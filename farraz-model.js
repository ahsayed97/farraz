/* ============================================================
   JS/farraz-model.js — تشغيل موديل فرز جوه المتصفح (بدون سيرفر)
   ------------------------------------------------------------
   كل حاجة محلية: مفيش أي طلب شبكة. الموديل ومكتبة التشغيل
   محفوظين كـ base64 جوه ملفات JS وبيتحمّلوا بـ <script>.
   الموديل: MobileCLIP2-S0 image encoder (ONNX) → L2 norm →
   StandardScaler → VotingClassifier (LR + SVC + MLP) 11 class.
   ============================================================ */

(function () {
  "use strict";

  var MODEL_CHUNK_PREFIX = "./JS/model-";
  var WASM_CHUNK_PREFIX = "./JS/ortwasm-";
  var ORT_GLUE_SCRIPT = "./JS/ort-glue.js";
  var HEAD_JSON_SCRIPT = "./JS/head-json.js";
  var HEAD_BIN_PREFIX = "./JS/head-bin-";

  var state = { status: "idle", progress: 0, error: null };
  var session = null;
  var head = null;
  var readyPromise = null;

  // ---------- loading helpers ----------
  function loadScript(src, attempts) {
    var tries = attempts || 3;
    return new Promise(function (resolve, reject) {
      var attempt = 0;
      function tryOnce() {
        attempt++;
        var s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = function () { resolve(); };
        s.onerror = function () {
          if (s.parentNode) s.parentNode.removeChild(s);
          if (attempt < tries) {
            // الشبكة بتقطع أحيانًا على الموبايل: نعيد المحاولة قبل ما نستسلم
            setTimeout(tryOnce, attempt === 1 ? 400 : 1200);
          } else {
            reject(new Error("تعذر تحميل ملف: " + src));
          }
        };
        document.head.appendChild(s);
      }
      tryOnce();
    });
  }

  function b64ToBytes(b64) {
    var bin = atob(b64);
    var n = bin.length;
    var out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function takeChunks(key) {
    var arr = window[key] || [];
    window[key] = [];
    return arr;
  }

  async function loadModelBytes(onProgress) {
    var parts = (window.__FARRAZ_PARTS || {}).model || 1;
    window.__FARRAZ_MODEL_CHUNKS = [];
    for (var i = 1; i <= parts; i++) {
      await loadScript(MODEL_CHUNK_PREFIX + i + ".js");
      if (onProgress) onProgress(i / parts * 0.8);
    }
    if (onProgress) onProgress(0.85);
    var b64 = takeChunks("__FARRAZ_MODEL_CHUNKS").join("");
    return b64ToBytes(b64).buffer;
  }

  async function loadWasmBytes() {
    var parts = (window.__FARRAZ_PARTS || {}).wasm || 1;
    window.__FARRAZ_ORTWASM_CHUNKS = [];
    for (var i = 1; i <= parts; i++) await loadScript(WASM_CHUNK_PREFIX + i + ".js");
    var b64 = takeChunks("__FARRAZ_ORTWASM_CHUNKS").join("");
    return b64ToBytes(b64).buffer;
  }

  async function loadHead(onProgress) {
    await loadScript(HEAD_JSON_SCRIPT);
    var man = window.__FARRAZ_HEAD_JSON;
    var parts = (window.__FARRAZ_PARTS || {}).head || 1;
    window.__FARRAZ_HEAD_BIN_CHUNKS = [];
    for (var i = 1; i <= parts; i++) await loadScript(HEAD_BIN_PREFIX + i + ".js");
    var b64 = (window.__FARRAZ_HEAD_BIN_CHUNKS || []).join("");
    window.__FARRAZ_HEAD_BIN_CHUNKS = [];
    if (!man || !b64) throw new Error("ملف الأوزان مش موجود");
    var bytes = b64ToBytes(b64);
    return { man: man, buf: bytes.buffer };
  }

  // ---------- classifier head (sklearn-compatible) ----------
  function getArr(man, buf, name) {
    var a = man.arrays[name];
    var n = a.shape.reduce(function (x, y) { return x * y; }, 1);
    return { data: new Float32Array(buf, a.offset * 4, n), shape: a.shape };
  }

  function softmax(v) {
    var m = -Infinity, i;
    for (i = 0; i < v.length; i++) if (v[i] > m) m = v[i];
    var s = 0, e = new Float64Array(v.length);
    for (i = 0; i < v.length; i++) { e[i] = Math.exp(v[i] - m); s += e[i]; }
    for (i = 0; i < v.length; i++) e[i] /= s;
    return e;
  }

  // libsvm multiclass_probability (Wu, Lin, Weng 2004), identical iteration to libsvm svm.cpp
  function multiclassProbability(k, r) {
    var Q = new Float64Array(k * k), Qp = new Float64Array(k), pv = new Float64Array(k);
    var eps = 0.005 / k, maxIter = Math.max(100, k), t, j, iter;
    for (t = 0; t < k; t++) {
      pv[t] = 1 / k;
      Q[t * k + t] = 0;
      for (j = 0; j < t; j++) { Q[t * k + t] += r[j * k + t] * r[j * k + t]; Q[t * k + j] = Q[j * k + t]; }
      for (j = t + 1; j < k; j++) { Q[t * k + t] += r[j * k + t] * r[j * k + t]; Q[t * k + j] = -r[j * k + t] * r[t * k + j]; }
    }
    for (iter = 0; iter < maxIter; iter++) {
      var pQp = 0;
      for (t = 0; t < k; t++) { var s = 0; for (j = 0; j < k; j++) s += Q[t * k + j] * pv[j]; Qp[t] = s; pQp += pv[t] * s; }
      var maxErr = 0;
      for (t = 0; t < k; t++) { var e = Math.abs(Qp[t] - pQp); if (e > maxErr) maxErr = e; }
      if (maxErr < eps) break;
      for (t = 0; t < k; t++) {
        var diff = (-Qp[t] + pQp) / Q[t * k + t];
        pv[t] += diff;
        pQp = (pQp + diff * (diff * Q[t * k + t] + 2 * Qp[t])) / (1 + diff) / (1 + diff);
        for (j = 0; j < k; j++) { Qp[j] = (Qp[j] + diff * Q[t * k + j]) / (1 + diff); pv[j] /= (1 + diff); }
      }
    }
    return pv;
  }

  function createHead(man, buf) {
    var A = {};
    Object.keys(man.arrays).forEach(function (k) { A[k] = getArr(man, buf, k); });
    var modelByName = {};
    man.models.forEach(function (m) { modelByName[m.name] = m; });

    function lrProba(x) {
      var C = A.lr_coef.shape[0], D = A.lr_coef.shape[1], coef = A.lr_coef.data, b = A.lr_intercept.data;
      var z = new Float64Array(C);
      for (var c = 0; c < C; c++) { var s = b[c], off = c * D; for (var d = 0; d < D; d++) s += coef[off + d] * x[d]; z[c] = s; }
      return softmax(z);
    }

    function mlpProba(x) {
      var D = A.mlp_w0.shape[0], H = A.mlp_w0.shape[1], C = A.mlp_w1.shape[1];
      var w0 = A.mlp_w0.data, b0 = A.mlp_b0.data, w1 = A.mlp_w1.data, b1 = A.mlp_b1.data;
      var h = new Float64Array(H), d, j, c;
      for (j = 0; j < H; j++) { var s = b0[j]; for (d = 0; d < D; d++) s += w0[d * H + j] * x[d]; h[j] = s > 0 ? s : 0; }
      var z = new Float64Array(C);
      for (c = 0; c < C; c++) { var t = b1[c]; for (j = 0; j < H; j++) t += w1[j * C + c] * h[j]; z[c] = t; }
      return softmax(z);
    }

    function svcProba(x) {
      var sv = A.svc_sv, dc = A.svc_dual_coef.data, ic = A.svc_intercept.data;
      var pa = A.svc_probA.data, pb = A.svc_probB.data, ns = A.svc_n_support.data;
      var nSV = sv.shape[0], D = sv.shape[1], k = modelByName.svc.n_classes, gamma = modelByName.svc.gamma;
      var start = new Int32Array(k + 1), i, s, d;
      for (i = 0; i < k; i++) start[i + 1] = start[i] + ns[i];
      var Kv = new Float64Array(nSV), sd = sv.data;
      for (s = 0; s < nSV; s++) {
        var d2 = 0, off = s * D;
        for (d = 0; d < D; d++) { var t = x[d] - sd[off + d]; d2 += t * t; }
        Kv[s] = Math.exp(-gamma * d2);
      }
      var r = new Float64Array(k * k), p = 0, ii, jj;
      for (ii = 0; ii < k; ii++) for (jj = ii + 1; jj < k; jj++, p++) {
        var f = ic[p], q;
        for (s = start[ii]; s < start[ii + 1]; s++) f += dc[(jj - 1) * nSV + s] * Kv[s];
        for (s = start[jj]; s < start[jj + 1]; s++) f += dc[ii * nSV + s] * Kv[s];
        var fApB = f * pa[p] + pb[p];
        q = fApB >= 0 ? Math.exp(-fApB) / (1 + Math.exp(-fApB)) : 1 / (1 + Math.exp(fApB));
        if (q < 1e-7) q = 1e-7;
        if (q > 1 - 1e-7) q = 1 - 1e-7;
        r[ii * k + jj] = q; r[jj * k + ii] = 1 - q;
      }
      return multiclassProbability(k, r);
    }

    function standardizeWith(x, key) {
      var m = A[key + '_mean'].data, s = A[key + '_scale'].data, z = new Float64Array(x.length);
      for (var i = 0; i < x.length; i++) z[i] = (x[i] - m[i]) / s[i];
      return z;
    }

    return function predict(features) {
      var base = Float64Array.from(features);
      var C = man.classes.length, out = new Float64Array(C);
      var weights = man.weights || man.models.map(function () { return 1; });
      var wsum = weights.reduce(function (a, b) { return a + b; }, 0);
      man.models.forEach(function (m, idx) {
        var x = m.scaler ? standardizeWith(base, m.scaler) : base;
        var pr = m.type === "LogisticRegression" ? lrProba(x)
               : m.type === "MLPClassifier" ? mlpProba(x)
               : svcProba(x);
        var w = weights[idx] / wsum;
        for (var c = 0; c < C; c++) out[c] += w * pr[c];
      });
      var best = 0;
      for (var c2 = 1; c2 < C; c2++) if (out[c2] > out[best]) best = c2;
      var all = [];
      for (var c3 = 0; c3 < C; c3++) all.push({ label: man.classes[c3], prob: out[c3] });
      all.sort(function (a, b) { return b.prob - a.prob; });
      return { label: man.classes[best], prob: out[best], all: all };
    };
  }

  // ---------- image → tensor ----------
  // Apple MobileCLIP preprocessing: shortest edge → 256 (bilinear), center crop 256, /255.
  // head.json can override mean/std if the training pipeline used CLIP normalization.
  function imageToTensor(img, norm) {
    var w = img.naturalWidth || img.videoWidth || img.width;
    var h = img.naturalHeight || img.videoHeight || img.height;
    if (!w || !h) throw new Error("الصورة مش محمّلة");

    var scale = 256 / Math.min(w, h);
    var rw = Math.max(256, Math.round(w * scale));
    var rh = Math.max(256, Math.round(h * scale));

    var tmp = document.createElement("canvas");
    tmp.width = rw; tmp.height = rh;
    var tctx = tmp.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(img, 0, 0, rw, rh);

    var out = document.createElement("canvas");
    out.width = 256; out.height = 256;
    var ctx = out.getContext("2d");
    var sx = Math.floor((rw - 256) / 2), sy = Math.floor((rh - 256) / 2);
    ctx.drawImage(tmp, sx, sy, 256, 256, 0, 0, 256, 256);

    var data = ctx.getImageData(0, 0, 256, 256).data;
    var arr = new Float32Array(3 * 256 * 256);
    var mean = (norm && norm.mean) || [0, 0, 0];
    var std = (norm && norm.std) || [1, 1, 1];
    var plane = 256 * 256;
    for (var i = 0, px = 0; i < data.length; i += 4, px++) {
      arr[px] = (data[i] / 255 - mean[0]) / std[0];
      arr[plane + px] = (data[i + 1] / 255 - mean[1]) / std[1];
      arr[2 * plane + px] = (data[i + 2] / 255 - mean[2]) / std[2];
    }
    return arr;
  }

  function l2norm(v) {
    var s = 0, i;
    for (i = 0; i < v.length; i++) s += v[i] * v[i];
    s = Math.sqrt(s) || 1;
    var out = new Float64Array(v.length);
    for (i = 0; i < v.length; i++) out[i] = v[i] / s;
    return out;
  }

  // ---------- public API ----------
  function load(onStatus) {
    if (readyPromise) return readyPromise;
    readyPromise = (async function () {
      state.status = "loading"; state.progress = 0;
      if (onStatus) onStatus(state);

      await loadScript(ORT_GLUE_SCRIPT);
      var headData = await loadHead();
      state.status = "downloading"; state.progress = 0.1;
      if (onStatus) onStatus(state);

      var wasmBuf = await loadWasmBytes();
      var modelBuf = await loadModelBytes(function (f) {
        state.progress = 0.1 + f * 0.9;
        if (onStatus) onStatus(state);
      });

      state.status = "starting"; state.progress = 1;
      if (onStatus) onStatus(state);

      if (!window.ort) throw new Error("مكتبة التشغيل مش محمّلة");
      var ort = window.ort;
      ort.env.wasm.numThreads = 1;      // مفيش SharedArrayBuffer على file://
      ort.env.wasm.proxy = false;       // من غير Worker
      // مكتبة التشغيل بتحمّل ملف glue صغير (mjs) بـ import()، وده مش مسموح من file://
      // فبنعمله Blob URL من النص المدمج ونمرّره بالطريقة الرسمية.
      if (window.__FARRAZ_ORT_MJS) {
        var mjsBlob = new Blob([window.__FARRAZ_ORT_MJS], { type: "text/javascript" });
        ort.env.wasm.wasmPaths = { mjs: URL.createObjectURL(mjsBlob) };
      }
      ort.env.wasm.wasmBinary = wasmBuf;

      session = await ort.InferenceSession.create(modelBuf, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all"
      });
      head = createHead(headData.man, headData.buf);
      state.status = "ready"; state.progress = 1; state.error = null;
      if (onStatus) onStatus(state);
      return true;
    })().catch(function (e) {
      state.status = "error"; state.error = e && e.message ? e.message : String(e);
      if (onStatus) onStatus(state);
      // نصفّر الوعد عشان المحاولة الجاية تبدأ من الأول بدل ما ترجع نفس الخطأ
      readyPromise = null;
      throw e;
    });
    return readyPromise;
  }

  async function embed(image) {
    await load();
    var ort = window.ort;
    var norm = (window.__FARRAZ_HEAD_JSON || {}).normalize || null;
    var input = imageToTensor(image, norm);
    var tensor = new ort.Tensor("float32", input, [1, 3, 256, 256]);
    var out = await session.run({ pixel_values: tensor });
    return l2norm(out.image_embeds.data);
  }

  async function classify(image) {
    await load();
    var ort = window.ort;
    var norm = (window.__FARRAZ_HEAD_JSON || {}).normalize || null;
    var input = imageToTensor(image, norm);
    var tensor = new ort.Tensor("float32", input, [1, 3, 256, 256]);
    var out = await session.run({ pixel_values: tensor });
    var emb = out.image_embeds.data;
    return head(l2norm(emb));
  }

  window.FarrazModel = {
    load: load,
    classify: classify,
    embed: embed,
    state: function () { return state; },
    isReady: function () { return state.status === "ready"; }
  };
})();
