// // // التبديل التفاعلي لعرض تجربة الكاميرا والفرز في الـ Hero Section
// // document.addEventListener("DOMContentLoaded", function () {
// //     const btnTry = document.getElementById("btnTryScanner");
// //     const scanTitle = document.getElementById("scanResultTitle");
// //     const scanBadge = document.getElementById("scanResultBadge");
// //     const scanIcon = document.getElementById("scanIcon");

// //     // قائمة عينات للتنقل بينها عند الضغط على زر التجربة
// //     const samples = [
// //         {
// //             title: "زجاجة بلاستيكية",
// //             icon: "bi-cup-straw",
// //             badge: '<i class="bi bi-arrow-repeat"></i> قابلة للتدوير — 2.5 ج.م/كجم',
// //             bg: "rgba(32, 201, 151, 0.2)",
// //             border: "#20c997",
// //             color: "#6ee7b7"
// //         },
// //         {
// //             title: "عبوة كانز ألومنيوم",
// //             icon: "bi-box-seam",
// //             badge: '<i class="bi bi-currency-dollar"></i> خردة قيمة — 45 ج.م/كجم',
// //             bg: "rgba(245, 158, 11, 0.2)",
// //             border: "#f59e0b",
// //             color: "#fde047"
// //         },
// //         {
// //             title: "بطارية جافة",
// //             icon: "bi-battery-charging",
// //             badge: '<i class="bi bi-exclamation-triangle"></i> خطرة — متترميش',
// //             bg: "rgba(239, 68, 68, 0.2)",
// //             border: "#ef4444",
// //             color: "#fca5a5"
// //         }
// //     ];

// //     let currentIndex = 0;

// //     if (btnTry) {
// //         btnTry.addEventListener("click", function (e) {
// //             e.preventDefault();
// //             currentIndex = (currentIndex + 1) % samples.length;
// //             const item = samples[currentIndex];

// //             // تحديث العناوين والأيقونات بشكل جذاب
// //             scanTitle.textContent = item.title;
// //             scanIcon.className = `bi ${item.icon} battery-icon`;
// //             scanBadge.innerHTML = item.badge;

// //             scanBadge.style.backgroundColor = item.bg;
// //             scanBadge.style.borderColor = item.border;
// //             scanBadge.style.color = item.color;
// //         });
// //     }
// // });




// // document.addEventListener("DOMContentLoaded", function () {
// //   const btnTry = document.getElementById("btnTryScanner");
// //   const scanTitle = document.getElementById("scanResultTitle");
// //   const scanBadge = document.getElementById("scanResultBadge");
// //   const scanIcon = document.getElementById("scanIcon");
// //   const resultItemIcon = document.getElementById("resultItemIcon");
// //   const scanStatus = document.getElementById("scanStatus");
// //   const scanHint = document.getElementById("scanHint");
// //   const scanFooterText = document.getElementById("scanFooterText");
// //   const scanResultCard = document.getElementById("scanResultCard");
// //   const scanSquares = [
// //     ...document.querySelectorAll("#scanSquares .scan-square")
// //   ];

// //   if (!scanTitle || !scanBadge || !scanIcon || scanSquares.length !== 5) {
// //     console.error("Farraz Scanner: راجع عناصر HTML الخاصة بالماسح.");
// //     return;
// //   }

// //   // عينات تجريبية للعرض فقط، وليست نتائج نموذج ذكاء اصطناعي حقيقي.
// //   const samples = [
// //     {
// //       title: "زجاجة بلاستيكية",
// //       icon: "bi-cup-straw",
// //       badgeIcon: "bi-arrow-repeat",
// //       badge: "قابلة للتدوير — 2.5 ج.م/كجم",
// //       status: "تم التعرف على زجاجة",
// //       hint: "تم تحليل شكل العبوة",
// //       footer: "البلاستيك قابل لإعادة التدوير",
// //       color: "#20c997",
// //       soft: "rgba(32, 201, 151, 0.12)",
// //       border: "rgba(32, 201, 151, 0.4)"
// //     },
// //     {
// //       title: "عبوة كانز ألومنيوم",
// //       icon: "bi-cup",
// //       badgeIcon: "bi-currency-exchange",
// //       badge: "معدن قابل للتدوير — 45 ج.م/كجم",
// //       status: "تم التعرف على عبوة معدنية",
// //       hint: "تم تحليل شكل المعدن",
// //       footer: "افصل المعادن عن باقي المخلفات",
// //       color: "#fbbf24",
// //       soft: "rgba(245, 158, 11, 0.12)",
// //       border: "rgba(245, 158, 11, 0.4)"
// //     },
// //     {
// //       title: "بطارية جافة",
// //       icon: "bi-battery-charging",
// //       badgeIcon: "bi-exclamation-triangle",
// //       badge: "مخلفات خطرة — تعامل بحذر",
// //       status: "تم التعرف على بطارية",
// //       hint: "تم اكتشاف عنصر يحتاج إلى الحذر",
// //       footer: "لا تلقِ البطاريات مع القمامة العادية",
// //       color: "#fb7185",
// //       soft: "rgba(239, 68, 68, 0.12)",
// //       border: "rgba(239, 68, 68, 0.4)"
// //     },
// //     {
// //       title: "ورق وكرتون",
// //       icon: "bi-file-earmark-text",
// //       badgeIcon: "bi-recycle",
// //       badge: "قابل لإعادة التدوير",
// //       status: "تم التعرف على الورق",
// //       hint: "تم تحليل خامة الورق",
// //       footer: "حافظ على الورق جافًا قبل الفرز",
// //       color: "#60a5fa",
// //       soft: "rgba(96, 165, 250, 0.12)",
// //       border: "rgba(96, 165, 250, 0.4)"
// //     },
// //     {
// //       title: "عبوة زجاجية",
// //       icon: "bi-droplet",
// //       badgeIcon: "bi-recycle",
// //       badge: "زجاج قابل لإعادة التدوير",
// //       status: "تم التعرف على الزجاج",
// //       hint: "تم تحليل شكل العبوة الزجاجية",
// //       footer: "تعامل مع الزجاج المكسور بحذر",
// //       color: "#a78bfa",
// //       soft: "rgba(167, 139, 250, 0.12)",
// //       border: "rgba(167, 139, 250, 0.4)"
// //     }
// //   ];

// //   let currentIndex = 0;
// //   let currentStep = 0;
// //   let scanTimer = null;
// //   let isScanning = false;

// //   function setIcon(element, iconName) {
// //     if (!element) return;

// //     element.className = `bi ${iconName}`;
// //   }



// //   function updateSquareAnimation(step) {
// //   const icons = [
// //     "bi-search",
// //     "bi-camera",
// //     "bi-box",
// //     "bi-recycle",
// //     "bi-check-lg"
// //   ];

// //   scanSquares.forEach((square, index) => {
// //     square.classList.toggle("active", index === step);
// //     square.classList.remove("completed");

// //     const icon = square.querySelector("i");

// //     if (icon) {
// //       icon.className = `bi ${icons[index]}`;
// //     }
// //   });
// // }

// //   function updateSquareAnimation(step) {
// //     scanSquares.forEach((square, index) => {
// //       square.classList.toggle("active", index === step);
// //       square.classList.toggle("completed", index < step);

// //       const icon = square.querySelector("i");

// //       if (icon) {
// //         icon.className =
// //           index < step
// //             ? "bi bi-check-lg"
// //             : [
// //                 "bi bi-search",
// //                 "bi bi-cpu",
// //                 "bi bi-box-seam",
// //                 "bi bi-recycle",
// //                 "bi bi-check-lg"
// //               ][index];
// //       }
// //     });
// //   }

//   function showSample(item) {
//     scanTitle.textContent = item.title;
//     scanStatus.textContent = item.status;

//     scanHint.innerHTML =
//       `<i class="bi bi-stars"></i> ${item.hint}`;

//     scanFooterText.textContent = item.footer;

//     scanBadge.innerHTML =
//       `<i class="bi ${item.badgeIcon}"></i> ${item.badge}`;

//     // الأيقونة الرئيسية
//     setIcon(scanIcon, item.icon);

//     // أيقونة بطاقة النتيجة
//     if (resultItemIcon) {
//       resultItemIcon.innerHTML =
//         `<i class="bi ${item.icon}"></i>`;
//       resultItemIcon.style.color = item.color;
//       resultItemIcon.style.backgroundColor = item.soft;
//     }

//     // ألوان النتيجة
//     scanBadge.style.color = item.color;
//     scanBadge.style.backgroundColor = item.soft;
//     scanBadge.style.borderColor = item.border;

//     if (scanResultCard) {
//       scanResultCard.style.borderColor = item.border;
//     }

//     // تأثير ظهور العنصر الجديد
//     const detectedObject = document.getElementById("detectedObject");

//     if (detectedObject) {
//       detectedObject.style.color = item.color;
//       detectedObject.style.backgroundColor = item.soft;
//       detectedObject.style.borderColor = item.border;

//       detectedObject.classList.remove("icon-change");

//       // إعادة تشغيل حركة ظهور الأيقونة
//       void detectedObject.offsetWidth;

//       detectedObject.classList.add("icon-change");
//     }
//   }

//   function startScan() {
//     if (scanTimer) {
//       clearInterval(scanTimer);
//     }

//     isScanning = true;
//     currentStep = 0;

//     // ابدأ من أول مربع
//     updateSquareAnimation(currentStep);

//     scanStatus.textContent = "جاري تحليل العنصر...";
//     scanHint.innerHTML =
//       '<i class="bi bi-stars"></i> الذكاء الاصطناعي بيحلل الصورة';

//     scanTimer = setInterval(function () {
//       currentStep++;

//       if (currentStep >= scanSquares.length) {
//         // اكتملت دورة المربعات الخمسة
//         currentIndex = (currentIndex + 1) % samples.length;

//         showSample(samples[currentIndex]);

//         // إعادة الحركة إلى أول مربع
//         currentStep = 0;
//         updateSquareAnimation(currentStep);
//       } else {
//         updateSquareAnimation(currentStep);
//       }
//     }, 650);
//   }

//   // عرض أول عنصر عند تحميل الصفحة
//   showSample(samples[currentIndex]);
//   updateSquareAnimation(0);

//   // تشغيل التأثير تلقائيًا
//   startScan();

//   // زر جرب الماسح: يبدأ دورة جديدة من أولها
//   if (btnTry) {
//     btnTry.addEventListener("click", function () {
//       currentIndex = (currentIndex + 1) % samples.length;
//       showSample(samples[currentIndex]);
//       startScan();
//     });
//   }
// التبديل التفاعلي لعرض تجربة الكاميرا والفرز في الـ Hero Section تلقائياً وبشكل دوري
// التبديل التفاعلي لعرض تجربة الكاميرا والفرز في الـ Hero Section تلقائياً وبشكل دوري
// document.addEventListener("DOMContentLoaded", function () {
//     console.log("تم تحميل جافاسكريبت سكانر فرّز بنجاح!");

//     const btnTry = document.getElementById("btnTryScanner");
    
//     // استخدام كلاسات التصميم (Selectors) للوصول للعناصر بشكل مضمون 100%
//     const nameEl = document.querySelector(".info-title");
//     const priceEl = document.querySelector(".info-price");
//     const badgeEl = document.querySelector(".info-badge");
//     const iconContainer = document.querySelector(".icon-display-area");

//     // اختبار فوري للتأكد من أن جافاسكريبت عثر على العناصر في صفحتك
//     if (!nameEl || !priceEl || !badgeEl || !iconContainer) {
//         console.error("خطأ: لم يتم العثور على عناصر واجهة السكانر في ملف الـ HTML. يرجى التأكد من مطابقة الكود.");
//         return;
//     }

//     // مصفوفة البيانات والأيقونات البرمجية SVG المطابقة لشاشات التطبيق لديك وللصور
//     const samples = [
//         {
//             name: "زجاجة مية بلاستيك",
//             badge: "بلاستيك - تعاد",
//             badgeStyle: "bg-recycle",
//             price: "10-13 جنيه للكيلو",
//             svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M10 2h4v3h-4zM9 5h6v3H9zM7 9h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V9z" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M7 14h10" stroke="#ffffff" stroke-width="1.8"/></svg>`
//         },
//         {
//             name: "كانز",
//             badge: "معدن - تعاد",
//             badgeStyle: "bg-recycle",
//             price: "70-80 جنيه للكيلو",
//             svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
//         },
//         {
//             name: "كرتونة",
//             badge: "كرتون - تعاد",
//             badgeStyle: "bg-recycle",
//             price: "6-7 جنيه للكيلو",
//             svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
//         },
//         {
//             name: "لابتوب",
//             badge: "إلكترونيات - خطرة",
//             badgeStyle: "bg-hazard",
//             price: "ليه ثمن: 100-600 جنيه",
//             svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#ffffff" stroke-width="1.8" fill="none"/><rect x="9" y="9" width="6" height="6" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" stroke="#ffffff" stroke-width="1.8"/></svg>`
//         }
//     ];  

//     let currentIndex = 0;  

//     // دالة لتحديث واجهة المسح الضوئي بناءً على العنصر الحالي
//     function updateScannerDisplay() {
//         const item = samples[currentIndex];
//         console.log("جاري عرض عنصر: " + item.name);

//         // تحديث الاسم والسعر في البطاقة البيضاء بالأسفل
//         nameEl.innerText = item.name;
//         priceEl.innerText = item.price;

//         // تحديث نص الشارة وكلاس التلوين الخاص بها
//         badgeEl.innerText = item.badge;
//         badgeEl.className = `info-badge ${item.badgeStyle}`;

//         // حقن أيقونة الـ SVG الجديدة داخل مربع الفحص
//         iconContainer.innerHTML = item.svg;

//         // الانتقال المستمر للعنصر التالي بشكل حلقة دائرية
//         currentIndex = (currentIndex + 1) % samples.length;
//     }

//     // تشغيل الفحص والتبديل التلقائي بشكل فوري فور تحميل الصفحة
//     updateScannerDisplay();
    
//     // ضبط العداد لتبديل الأيقونات والبيانات ديناميكياً كل ثانيتين (2000 مللي ثانية)
//     let scanInterval = setInterval(updateScannerDisplay, 2000);

//     // إذا ضغط المستخدم على زر "جرب الماسح"، ينتقل للعنصر التالي فوراً ويعيد تصفير العداد
//     if (btnTry) {  
//         btnTry.addEventListener("click", function (e) {  
//             e.preventDefault();  
//             clearInterval(scanInterval); 
//             updateScannerDisplay();      
//             scanInterval = setInterval(updateScannerDisplay, 2000); 
//         });  
//     }
// });


// محرك سكانر فرّز المطور والمؤمن ضد أخطاء التوقيت والتحميل بالمتصفح
(function () {
    let scanInterval = null;
    let currentIndex = 0;

    // مصفوفة البيانات والأيقونات البرمجية SVG المطابقة لشاشات التطبيق لديك وللصور
    // const samples = [
    //     {
    //         name: "زجاجة مية بلاستيك",
    //         badge: "بلاستيك - تعاد",
    //         badgeStyle: "bg-recycle",
    //         price: "10-13 جنيه للكيلو",
    //         svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M10 2h4v3h-4zM9 5h6v3H9zM7 9h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V9z" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M7 14h10" stroke="#ffffff" stroke-width="1.8"/></svg>`
    //     },
    //     {
    //         name: "كانز",
    //         badge: "معدن - تعاد",
    //         badgeStyle: "bg-recycle",
    //         price: "70-80 جنيه للكيلو",
    //         svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
    //     },
    //     {
    //         name: "كرتونة",
    //         badge: "كرتون - تعاد",
    //         badgeStyle: "bg-recycle",
    //         price: "6-7 جنيه للكيلو",
    //         svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
    //     },
    //       {
    //         name: "لابتوب",
    //         badge: "إلكترونيات - خطرة",
    //         badgeStyle: "bg-danger",
    //         price: "ليه ثمن: 100-600 جنيه",
    //         svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#ffffff" stroke-width="1.8" fill="none"/><rect x="9" y="9" width="6" height="6" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" stroke="#ffffff" stroke-width="1.8"/></svg>`
    //     }
    //     ,
    //     {
    //         name: "لابتوب",
    //         badge: "إلكترونيات - خطرة",
    //         badgeStyle: "bg-danger",
    //         price: "ليه ثمن: 100-600 جنيه",
    //         svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#ffffff" stroke-width="1.8" fill="none"/><rect x="9" y="9" width="6" height="6" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" stroke="#ffffff" stroke-width="1.8"/></svg>`
    //     }
          
    // ];



    // مصفوفة البيانات المحدثة لتشمل 5 عناصر ممسوحة تلقائياً كل ثانيتين
    const samples = [
        {
            name: "زجاجة مية بلاستيك",
            badge: "بلاستيك - تعاد",
            badgeStyle: "bg-recycle",
            price: "10-13 جنيه للكيلو",
            svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M10 2h4v3h-4zM9 5h6v3H9zM7 9h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V9z" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M7 14h10" stroke="#ffffff" stroke-width="1.8"/></svg>`
        },
        {
            name: "معدن",
            badge: "معدن - تعاد",
            badgeStyle: "bg-recycle",
            price: "70-80 جنيه للكيلو",
            svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
        },
        {
            name: "كرتونة",
            badge: "كرتون - تعاد",
            badgeStyle: "bg-recycle",
            price: "6-7 جنيه للكيلو",
            svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#ffffff" stroke-width="1.8" fill="none"/></svg>`
        },
        {
            name: "لابتوب",
            badge: "إلكترونيات - خطرة",
            badgeStyle: "bg-hazard",
            price: "ليه ثمن: 100-600 جنيه",
            svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#ffffff" stroke-width="1.8" fill="none"/><rect x="9" y="9" width="6" height="6" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" stroke="#ffffff" stroke-width="1.8"/></svg>`
        },
        {
            name: "بطارية",
            badge: "خطرة - ماترميهاش",
            badgeStyle: "bg-danger",
            price: "⚠️ سلمها لمحل موبايلات",
            // أيقونة البطارية العمودية المطابقة تماماً للصورة الجديدة اللي بعتها
            svg: `<svg viewBox="0 0 24 24" style="display:block; width:85px; height:85px;"><rect x="6" y="6" width="12" height="14" rx="2" stroke="#ffffff" stroke-width="1.8" fill="none"/><path d="M10 3h4v3h-4z" stroke="#ffffff" stroke-width="1.8" fill="#ffffff"/><path d="M9 10h6M9 13h6M9 16h6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/></svg>`
        }
    ];

    function updateScannerDisplay() {
        // البحث عن العناصر في كل دورة للتأكد من اصطيادها بعد تحميل الـ DOM
        const nameEl = document.querySelector(".info-title");
        const priceEl = document.querySelector(".info-price");
        const badgeEl = document.querySelector(".info-badge");
        const iconContainer = document.querySelector(".icon-display-area");

        if (nameEl && priceEl && badgeEl && iconContainer) {
            const item = samples[currentIndex];
            
            // تحديث محتوى النصوص والأسعار بداخل المربع الأبيض السفلي
            nameEl.innerText = item.name;
            priceEl.innerText = item.price;

            // تحديث نص ولون الشارة المرافقة للبيانات
            badgeEl.innerText = item.badge;
            badgeEl.className = `info-badge ${item.badgeStyle}`;

            // حقن رمز الـ SVG الأبيض الصافي بداخل مربع الفحص
            iconContainer.innerHTML = item.svg;

            // الانتقال الدوري الدائري للعنصر التالي
            currentIndex = (currentIndex + 1) % samples.length;
        }
    }

    function initScannerEngine() {
        // التأكد من عدم تشغيل مكرر للعداد الآلي
        if (scanInterval) clearInterval(scanInterval);

        // تشغيل دورة الفحص الأولى فوراً
        updateScannerDisplay();

        // ضبط المحرك لتبديل الأيقونات والبيانات تلقائياً كل ثانيتين (2000 مللي ثانية)
        scanInterval = setInterval(updateScannerDisplay, 2000);

        // إعادة ربط حدث الضغط على زر "جرب الماسح"
        const btnTry = document.getElementById("btnTryScanner");
        if (btnTry) {
            // التخلص من أي مستمعات قديمة لمنع تكرار الوظائف
            const newBtnTry = btnTry.cloneNode(true);
            btnTry.parentNode.replaceChild(newBtnTry, btnTry);

            newBtnTry.addEventListener("click", function (e) {
                e.preventDefault();
                clearInterval(scanInterval);
                updateScannerDisplay();
                scanInterval = setInterval(updateScannerDisplay, 2000);
            });
        }
    }

    // آلية الفحص الذكي للتحقق من جاهزية العناصر في الصفحة وبدء المحرك فوراً
    const checkExist = setInterval(function () {
        if (document.querySelector(".icon-display-area")) {
            console.log("تم رصد واجهة الفحص بنجاح. بدء محرك التبديل التلقائي...");
            initScannerEngine();
            clearInterval(checkExist);
        }
    }, 100); // يفحص الصفحة كل 100 مللي ثانية حتى يجد المربع المخصص للأيقونات ويبدأ العمل
})();


// آلية التفاعل والتبديل لسيكشن النداء الأخير وتشغيل واجهة الكاميرا
document.addEventListener("DOMContentLoaded", function () {
    const btnStart = document.getElementById("btn-start-click");
    const initialView = document.getElementById("cta-initial-view");
    const scannerView = document.getElementById("scanner-interactive-view");

    if (btnStart && initialView && scannerView) {
        btnStart.addEventListener("click", function (e) {
            e.preventDefault();
            
            // إخفاء كتل النصوص الأولى بنعومة
            initialView.style.opacity = "0";
            
            setTimeout(() => {
                initialView.classList.add("d-none");
                
                // إظهار واجهة السكانر التفاعلية المباشرة مكانه
                scannerView.classList.remove("d-none");
                scannerView.style.opacity = "0";
                
                // أنيميشن ظهور تدريجي انسيابي للفحص
                setTimeout(() => {
                    scannerView.style.opacity = "1";
                }, 50);
            }, 300);
        });
    }
});