// بيانات المنتجات — مستخرجة من حساب daytoday.co على إنستغرام
// الصور محفوظة محلياً في assets/img، وكل صورة مربوطة بالمنتج المناسب حسب محتواها.
const PRODUCTS = [
  {
    id: "p1",
    image: "assets/img/DZN5qpdoXPg.jpg",
    gallery: ["assets/img/DYRTgozIyQ_.jpg"],
    name: "معجون سبيدي",
    price: 5.75,
    category: "الأدوات والمعدات",
    emoji: "🧴",
    grad: ["#fce4ec", "#f8bbd0"],
    tag: "الأكثر طلباً",
    desc: "معجون سبيدي بعلبة عملية بسعر 5.75 ريال فقط — من قطع الـ 5.75 ريال اللي عليها إقبال كبير، والكمية محدودة."
  },
  {
    id: "p2",
    image: "assets/img/DbbiwMbovNt.jpg",
    gallery: [],
    name: "أسماك الفايتر",
    price: 11.5,
    category: "الأدوات والمعدات",
    emoji: "🐟",
    grad: ["#e0f7fa", "#b2ebf2"],
    tag: null,
    desc: "أسماك فايتر حيّة بألوان زاهية بـ 11.50 ريال — إضافة جميلة لزينة البيت أو هدية للأطفال."
  },
  {
    id: "p3",
    image: "assets/img/DYRP-bYonVj.jpg",
    gallery: [],
    name: "ألعاب ممتعة",
    price: 11.5,
    category: "الأدوات والمعدات",
    emoji: "🎮",
    grad: ["#fff3e0", "#ffe0b2"],
    tag: null,
    desc: "سيارات ريموت وألعاب مسلية للأطفال بـ 11.50 ريال — سيارات الريموت المطلوبة رجعت اتوفرت من جديد."
  },
  {
    id: "p4",
    image: "assets/img/DTTDJI4CCML.jpg",
    gallery: [],
    name: "افخم الاشكال",
    price: 11.5,
    category: "الأدوات والمعدات",
    emoji: "🔷",
    grad: ["#ede7f6", "#d1c4e9"],
    tag: "افخم القطع",
    desc: "أفخم القطع والأشكال بـ 11.50 ريال — تفاصيل أنيقة تناسب التزيين وتغليف الهدايا."
  },
  {
    id: "p5",
    image: "assets/img/DYRQFLrIwYi.jpg",
    gallery: [],
    name: "عنصر دوّار",
    price: null,
    category: "الأدوات والمعدات",
    emoji: "🔁",
    grad: ["#f1f8e9", "#dcedc8"],
    tag: null,
    desc: "منظّم دوّار من اللي نحتاجها في كل بيت — يرتّب الأغراض ويوفر المساحة، ومتوفر بجميع الأحجام."
  },
  {
    id: "p6",
    image: "assets/img/DfptD3_Nfbz.jpg",
    gallery: [],
    name: "رميز",
    price: null,
    category: "الشتاء",
    emoji: "🌧️",
    grad: ["#e3f2fd", "#bbdefb"],
    tag: "شتوي",
    desc: "رميز بلمسة شتوية يناسب أجواء جدة هالفترة — يأتي بأكثر من لون، والسعر عند الطلب."
  },
  {
    id: "p7",
    image: null,
    gallery: [],
    name: "مظلة",
    price: null,
    category: "الشتاء",
    emoji: "☂️",
    grad: ["#e8f5e9", "#c8e6c9"],
    tag: "شتوي",
    desc: "مظلة عملية للشتاء تحميك من المطر — خفيفة وسهلة الحمل، والسعر عند الطلب."
  },
  {
    id: "p8",
    image: "assets/img/DbQIOlziFIb.jpg",
    gallery: [],
    name: "مظلة شمسية",
    price: null,
    category: "الشتاء",
    emoji: "🌤️",
    grad: ["#fff9c4", "#fff59d"],
    tag: "عروض الصيف",
    desc: "مظلة شمسية من عروض الصيف — تظللك في الرحلات والبحر، والسعر عند الطلب."
  },
  {
    id: "p9",
    image: "assets/img/Db0gdcBCJs4.jpg",
    gallery: [],
    name: "بوشيه",
    price: null,
    category: "الملابس",
    emoji: "🧥",
    grad: ["#f3e5f5", "#e1bee7"],
    tag: "قسم الملابس",
    desc: "بوشيه من قسم الملابس اللي عروضه ما تمزح — قطعة مميزة تكمل إطلالتك، والسعر عند الطلب."
  },
  {
    id: "p10",
    image: "assets/img/DZ0bJoxIadk.jpg",
    gallery: [],
    name: "حاجة رأس",
    price: null,
    category: "الملابس",
    emoji: "🧣",
    grad: ["#ffebee", "#ffcdd2"],
    tag: null,
    desc: "حاجة رأس أنيقة باللون الأخضر المميز — تكمل الإطلالة، ومتوفرة بأكثر من لون بالسعر عند الطلب."
  },
  {
    id: "p11",
    image: "assets/img/DYRTkgboiG3.jpg",
    gallery: [],
    name: "شاي",
    price: null,
    category: "الأطعمة والهدايا",
    emoji: "🍵",
    grad: ["#f0f4c3", "#e6ee9c"],
    tag: "طقم فناجين 11.50",
    desc: "شاي بأنواع مختارة، ومع طقم الفناجين الكامل بـ 11.50 ريال — جلستك ما تكمل إلا به."
  },
  {
    id: "p12",
    image: "assets/img/DgavdFBoVgo.jpg",
    gallery: ["assets/img/DYRS6Fpo0XH.jpg", "assets/img/DYRPxgGIcsM.jpg"],
    name: "هدايا العيد",
    price: null,
    category: "الأطعمة والهدايا",
    emoji: "🎁",
    grad: ["#fce4ec", "#f48fb1"],
    tag: "العيد",
    desc: "هدايا العيد بأسعار توفر عليكم — تغليف أنيق وأسعار تبدأ من 11.50 ريال، وفيه فساتين العيد للأطفال."
  },
  {
    id: "p13",
    image: "assets/img/Dgxr8WmIpJK.jpg",
    gallery: ["assets/img/Dg2ioY6ICiV.jpg", "assets/img/DTiezhoCC6T.jpg"],
    name: "منتجات رمضان",
    price: null,
    category: "الأطعمة والهدايا",
    emoji: "🌙",
    grad: ["#e0f2f1", "#b2dfdb"],
    tag: "رمضان",
    desc: "تسريبات رمضان وصلت — منتجات مختارة لرمضان بأسعار منافسة، والكميات محدودة فالحق عليها."
  }
];

// لمحة من معروضات الحساب: صور إضافية مع وصف مناسب لكل صورة
const LOOKBOOK = [
  { image: "assets/img/Da8g_81IlHg.jpg", title: "جولة في المتجر", desc: "مكان واحد يجمع كل احتياجاتكم — أقسام متنوعة تحت سقف واحد." },
  { image: "assets/img/Db0gQRyiANp.jpg", title: "عروض الأحذية", desc: "أقوى عروض الشوزات — موديلات متنوعة بأسعار مخفّضة." },
  { image: "assets/img/DbAfswyI0Vv.jpg", title: "وصل الترند", desc: "قطع ترند جديدة من سكيتشرز وغيرها — وصلّت حديثاً." },
  { image: "assets/img/DbEFVt4IsNP.jpg", title: "مستلزمات الرحلات", desc: "كل أغراض الشاليه والرحلات متوفرة قبل كل سفرة." },
  { image: "assets/img/DbQI1RKojXM.jpg", title: "عروض الريال", desc: "قطع مختارة بـ 1 ريال فقط — عروض لفترة محدودة." },
  { image: "assets/img/DbQIeZ5CHvT.jpg", title: "من أقوى العروض", desc: "عروض مختارة على منتجات متعددة داخل المتجر." },
  { image: "assets/img/DbQIsDqiJvC.jpg", title: "قبل نفاد الكمية", desc: "كميات محدودة على العروض — الحق قبل ما تخلص." },
  { image: "assets/img/DbQJCY7o7dD.jpg", title: "العودة للمدارس", desc: "تجهيزات المدارس بأكبر عروض الريال." },
  { image: "assets/img/Db_nNhVo3Os.jpg", title: "كل ما يخص المدارس", desc: "قرطاسية ومستلزمات مدرسية جاهزة لأول يوم دراسي." },
  { image: "assets/img/DfAvAndtCwq.jpg", title: "شيل", desc: "شيل بألوان وتصاميم مختلفة تناسب كل إطلالة." },
  { image: "assets/img/Dfe-8LVo2ao.jpg", title: "جولتنا في حي حطين", desc: "لقطات من جولتنا وتعرفنا على بيت الشاورما وحي حطين." },
  { image: "assets/img/DfRZewLtqFN.jpg", title: "فلوق يومنا", desc: "لقطات من يوم كامل في المتجر بين الرفوف والزبائن." },
  { image: "assets/img/DSnq06qiDoI.jpg", title: "زيت الشعر", desc: "زيت شعر خفيف يغذي الشعر ويعطيه لمعان صحي." },
  { image: "assets/img/DSnq5hiiL1-.jpg", title: "كريمات أصلية", desc: "كريمات عناية أصلية لازم تكون موجودة في كل بيت." },
  { image: "assets/img/DSnqoc1CFUa.jpg", title: "ترطيب الشتاء", desc: "مع الشتاء تحتاج ترطيب إضافي للبشرة — متوفر عندنا." },
  { image: "assets/img/DTS__E4CHk5.jpg", title: "مجموعة الصفايات", desc: "مجموعة من الصفايات بـ 11.50 ريال فقط." },
  { image: "assets/img/DYRTI_BIf8m.jpg", title: "أحذية نسائية", desc: "موديلات نسائية جميلة بـ 27.50 ريال." },
  { image: "assets/img/DZDmDczIVqg.jpg", title: "كميات محدودة", desc: "منتجات مختارة عليها إقبال — الحق عليها قبل النفاد." },
  { image: "assets/img/DZN55xlIMmB.jpg", title: "جرس بالبطارية", desc: "جرس يشتغل بالبطارية بـ 11.50 ريال." },
  { image: "assets/img/DZN6LObopb6.jpg", title: "المجموعة التوفيرية", desc: "طقم توفيري كامل بـ 11.50 ريال فقط." }
];

// دعم وضع المعاينة من لوحة التحكم (تعديلات محلية على هذا المتصفح فقط)
(function applyLocalPreview() {
  try {
    const raw = localStorage.getItem('daytoday_products_override');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && Array.isArray(data.PRODUCTS)) {
      PRODUCTS.length = 0;
      Array.prototype.push.apply(PRODUCTS, data.PRODUCTS);
    }
    if (data && Array.isArray(data.LOOKBOOK)) {
      LOOKBOOK.length = 0;
      Array.prototype.push.apply(LOOKBOOK, data.LOOKBOOK);
    }
  } catch (e) {
    /* تجاهل بيانات معاينة تالفة */
  }
})();

// تحديد الفئات من المنتجات
const CATEGORIES = ["الكل", ...Array.from(new Set(PRODUCTS.map(p => p.category)))];

// وصولية للعامة
window.PRODUCTS = PRODUCTS;
window.CATEGORIES = CATEGORIES;
window.LOOKBOOK = LOOKBOOK;
