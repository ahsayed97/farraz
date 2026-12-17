/* ============================================================
   JS/camera.js — سكربت الكاميرا والموديل
   ------------------------------------------------------------
   الجزء الأول (الشيم) بسيط: سكربت الفريق بيدوّر على زرار القائمة
   بتاعهم (#menuBtn و #mobileDrawer) اللي مش موجودين في صفحتنا،
   فبنعمل عنصرين مخفيين بدلهم عشان السكربت يشتغل زي ما هو.
   الجزء الثاني هو سكربت الفريق نفسه، منقول حرف بحرف من غير أي تعديل.
   ============================================================ */

(function farrazCameraCompat() {
  if (!document.getElementById("menuBtn")) {
    var btn = document.createElement("button");
    btn.id = "menuBtn";
    btn.type = "button";
    btn.hidden = true;
    btn.setAttribute("aria-hidden", "true");
    btn.style.display = "none";
    document.body.appendChild(btn);
  }
  if (!document.getElementById("mobileDrawer")) {
    var drawer = document.createElement("div");
    drawer.id = "mobileDrawer";
    drawer.hidden = true;
    drawer.setAttribute("aria-hidden", "true");
    drawer.style.display = "none";
    document.body.appendChild(drawer);
  }
})();

/* ==== من هنا: سكربت الفريق كما هو بالحرف ==== */
    // غيّر الرابط ده فقط لو قفلت Colab وعملت Restart وطلع لك رابط trycloudflare جديد
    const FARRAZ_API_URL =" https://poems-mpeg-competent-sales.trycloudflare.com/predict" ;
    const LABEL_AR = {
      battery: "بطارية",
      cardboard: "كرتون",
      ewaste: "إلكترونيات (e-waste)",
      glass: "زجاج",
      medicine: "أدوية",
      metal: "معدن",
      organic: "عضوي",
      paper: "ورق",
      plastic: "بلاستيك",
      textile: "منسوجات / ملابس",
      trash: "مخلفات عامة"
    };

    const menuBtn = document.getElementById("menuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    const openCamBtn = document.getElementById("openCamBtn");
    const closeCamBtn = document.getElementById("closeCamBtn");
    const captureBtn = document.getElementById("captureBtn");
    const filePicker = document.getElementById("filePicker");
    const camVideo = document.getElementById("camVideo");
    const camPreview = document.getElementById("camPreview");
    const camCanvas = document.getElementById("camCanvas");
    const camPlaceholder = document.getElementById("camPlaceholder");
    const snapControls = document.getElementById("snapControls");

    const outLabel = document.getElementById("outLabel");
    const outTip = document.getElementById("outTip");
    const outConf = document.getElementById("outConf");
    const outBars = document.getElementById("outBars");
    const outWarn = document.getElementById("outWarn");

    function resetResult() {
      if (outConf) outConf.textContent = "";
      if (outBars) outBars.innerHTML = "";
      if (outWarn) { outWarn.hidden = true; outWarn.textContent = ""; }
    }

    // يقرأ النتيجة بالصوت بالعربي (ميزة كبار السن وضعاف النظر)
    let farrazVoiceOn = true;
    function speakResult(name, tip) {
      try {
        if (!farrazVoiceOn || !("speechSynthesis" in window) || !name) return;
        window.speechSynthesis.cancel();
        const text = tip ? name + ". " + tip : name;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ar-EG";
        u.rate = 0.95;
        const voices = window.speechSynthesis.getVoices() || [];
        const arVoice = voices.filter(function (v) {
          return (v.lang || "").toLowerCase().indexOf("ar") === 0;
        })[0];
        if (arVoice) u.voice = arVoice;
        window.speechSynthesis.speak(u);
      } catch (e) { /* المتصفح مش بيدعم الصوت */ }
    }
    window.farrazVoiceToggle = function (on) { farrazVoiceOn = !!on; if (!on) { try { window.speechSynthesis.cancel(); } catch (e) {} } };

    function renderResult(data) {
      const ar = LABEL_AR[data.label] || data.label;
      outLabel.textContent = `${ar} (${data.label})`;
      outTip.textContent = data.recycling_tip || "افصل الخامة عن أي شوائب قبل التدوير.";
      speakResult(ar, data.recycling_tip || "");

      if (outConf) {
        outConf.textContent = (typeof data.confidence === "number")
          ? data.confidence.toFixed(1) + "%"
          : "";
      }

      if (outBars) {
        outBars.innerHTML = "";
        (data.top_3 || []).forEach(function (item, i) {
          const row = document.createElement("div");
          row.className = "bar-row";
          const name = LABEL_AR[item.label] || item.label;
          const pct = Number(item.confidence) || 0;
          const track = document.createElement("span");
          track.className = "bar-track";
          const fill = document.createElement("span");
          fill.className = "bar-fill" + (i > 0 ? " dim" : "");
          fill.style.width = pct + "%";
          track.appendChild(fill);
          const label = document.createElement("span");
          label.textContent = name;
          const value = document.createElement("span");
          value.textContent = pct.toFixed(1) + "%";
          row.appendChild(label);
          row.appendChild(track);
          row.appendChild(value);
          outBars.appendChild(row);
        });
      }

      if (outWarn) {
        if (typeof data.confidence === "number" && data.confidence < 60) {
          outWarn.hidden = false;
          outWarn.textContent = "⚠ نسبة التأكد أقل من 60%. صوّر تاني والحاجة أقرب وفي نور أفضل عشان النتيجة تبقى أدق.";
        } else {
          outWarn.hidden = true;
          outWarn.textContent = "";
        }
      }
    }

    let stream = null;

    menuBtn.addEventListener("click", () => {
      mobileDrawer.classList.toggle("open");
    });

    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mobileDrawer.classList.remove("open"));
    });

    function stopStream() {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      camVideo.srcObject = null;
      camVideo.style.display = "none";
      snapControls.classList.remove("active");
    }

    async function startStream() {
      stopStream();
      camPreview.style.display = "none";
      camPlaceholder.style.display = "block";
      camPlaceholder.textContent = "جاري تشغيل الكاميرا...";

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        camVideo.srcObject = stream;
        camVideo.style.display = "block";
        camPlaceholder.style.display = "none";
        snapControls.classList.add("active");
      } catch (err) {
        camPlaceholder.style.display = "block";
        camPlaceholder.textContent =
          "تعذر فتح الكاميرا مباشرة (قد لا تتوفر كاميرا أو لم يُمنح الإذن). استخدم «اختيار صورة».";
      }
    }

    async function sendToBackend(blob, filename = "image.jpg") {
      resetResult();
      outLabel.textContent = "جاري التصنيف...";
      outTip.textContent = "يتم تحليل الصورة وإحضار إرشادات إعادة التدوير...";

      try {
        const fd = new FormData();
        fd.append("file", blob, filename);

        const resp = await fetch(FARRAZ_API_URL, {
          method: "POST",
          body: fd
        });

        if (!resp.ok) {
          throw new Error(`خطأ من السيرفر (${resp.status})`);
        }

        const data = await resp.json();
        renderResult(data);
      } catch (e) {
        outLabel.textContent = "تعذر الاتصال";
        outTip.textContent = `تأكد أن نوتبوك Colab مفتوحة والـ Tunnel شغال. (${e.message})`;
      }
    }

    openCamBtn.addEventListener("click", startStream);

    closeCamBtn.addEventListener("click", () => {
      stopStream();
      camPlaceholder.style.display = "block";
      camPlaceholder.textContent = "تم إيقاف الكاميرا.";
    });

    captureBtn.addEventListener("click", () => {
      if (!camVideo.videoWidth || !camVideo.videoHeight) return;
      camCanvas.width = camVideo.videoWidth;
      camCanvas.height = camVideo.videoHeight;
      const ctx = camCanvas.getContext("2d");
      ctx.drawImage(camVideo, 0, 0, camCanvas.width, camCanvas.height);

      camCanvas.toBlob(
        (blob) => {
          if (!blob) return;
          camPreview.src = URL.createObjectURL(blob);
          camPreview.style.display = "block";
          stopStream();
          sendToBackend(blob, "capture.jpg");
        },
        "image/jpeg",
        0.9
      );
    });

    filePicker.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      stopStream();
      camPlaceholder.style.display = "none";
      camPreview.src = URL.createObjectURL(file);
      camPreview.style.display = "block";
      sendToBackend(file, file.name || "upload.jpg");
    });

    document.querySelectorAll(".mini-nav button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".mini-nav button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = document.querySelector(btn.getAttribute("data-scroll"));
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    });
