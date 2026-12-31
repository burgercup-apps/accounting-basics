/* جزء أودو — الدروس ٢٤–٣٦ والمشاريع الثلاثة. بيتحمّل بعد data.js وبيضيف على جزء أودو. */
(function () {
  var S = window.SITE;
  if (!S || !S.parts) return;
  var part = S.parts.filter(function (p) { return p.id === "odoo"; })[0];
  if (!part) return;

  var lessons = [
    {
      id: "o8", num: 24,
      title: "دورة المشتريات: من طلب عرض السعر لأمر الشراء",
      en: "Purchase Cycle: RFQ to Purchase Order",
      planned: true,
      desc: "أول خطوة في دورة المشتريات: بتطلب عرض سعر من مورد (أو أكتر)، بتقارن، وبتأكد أمر شراء"
    },
    {
      id: "o9", num: 25,
      title: "الاستلام وفاتورة المورد والمطابقة الثلاثية",
      en: "Receipts, Vendor Bills & Three-Way Match",
      planned: true,
      desc: "أمر الشراء لوحده مش بيدخل مخزون ولا مصروف"
    },
    {
      id: "o10", num: 26,
      title: "المستودعات والأصناف والأرصدة الافتتاحية",
      en: "Warehouses, Products & Opening Balances",
      planned: true,
      desc: "قبل أي حركة، النظام لازم يعرف الصنف بيتتبع إزاي وبيتحاسب إزاي، والمخزن فين، والرصيد اللي بدأت بيه"
    },
    {
      id: "o11", num: 27,
      title: "دورة المبيعات الكاملة: من عرض السعر للتحصيل",
      en: "Sales Cycle: Quotation to Payment",
      planned: true,
      desc: "نفس منطق المشتريات بالعكس: عرض سعر، أمر بيع، تسليم من المخزون، فاتورة عميل، وتحصيل"
    },
    {
      id: "o12", num: 28,
      title: "الخصومات وقوائم الأسعار وشروط الدفع",
      en: "Discounts, Pricelists & Payment Terms",
      planned: true,
      desc: "السعر مش رقم واحد: قائمة أسعار للشريحة، وخصم على السطر، وشروط دفع بتحدد الاستحقاق"
    },
    {
      id: "o13", num: 29,
      title: "المردودات والإشعارات المدينة",
      en: "Returns & Credit Notes",
      planned: true,
      desc: "المردود مش حذف فاتورة: بترجع البضاعة بحركة، وبترجع الفلوس بمستند"
    },
    {
      id: "o14", num: 30,
      title: "العملات وفروق العملة والتكاليف المجمعة",
      en: "Currencies, Exchange Differences & Landed Costs",
      planned: true,
      desc: "فاتورة باليورو وقيدك بالجنيه: مين بيلقط فرق الصرف، امتى…"
    },
    {
      id: "o15", num: 31,
      title: "الاستيراد والتصدير والدروب شيبنج وقواعد إعادة الطلب",
      en: "Import/Export, Dropshipping & Reordering Rules",
      planned: true,
      desc: "إدخال بيانات بالآلاف، وتصدير أي تقرير، وبضاعة بتوصل للعميل من المورد مباشرة، وحد أدنى بيولّد أمر شراء لوحده"
    },
    {
      id: "o16", num: 32,
      title: "المخزون والحركات والربط المحاسبي",
      en: "Inventory Moves & Accounting Link",
      planned: true,
      desc: "كل حركة مخزون ليها قيد"
    },
    {
      id: "o17", num: 33,
      title: "خصائص النظام ووحدات القياس والنقدية",
      en: "Settings, Units of Measure & Cash",
      planned: true,
      desc: "الإعدادات مش شاشة تقنية: كل خصيصة بتغيّر طريقة حساب"
    },
    {
      id: "o18", num: 34,
      title: "الأصول الثابتة (١): إنشاء الأصل وجدول الإهلاك",
      en: "Fixed Assets 1: Asset & Depreciation Board",
      planned: true,
      desc: "الأصل الثابت بيتكوّن من الفاتورة أو يدوي، وليه عمر وطريقة إهلاك…"
    },
    {
      id: "o19", num: 35,
      title: "الأصول الثابتة (٢): الإهلاك الدوري والاستبعاد والإقفال",
      en: "Fixed Assets 2: Depreciation, Disposal & Closing",
      planned: true,
      desc: "تشغيل الإهلاك، بيع الأصل، وقفل الفترة"
    },
    {
      id: "o20", num: 36,
      title: "مراجعة شاملة على أودو",
      en: "Odoo Full Review",
      planned: true,
      desc: "دورة كاملة على ملف شركة واحد: شراء واستلام وفاتورة وسداد، بيع وتسليم وفاتورة وتحصيل…"
    },
    {
      id: "prj1", num: 37,
      title: "مشروع تنفيذ ١: شركة خدمية",
      en: "Project 1: Service Company",
      planned: true,
      desc: "شركة خدمات من غير مخزون: شجرة حسابات خدمية، الخدمات كأصناف، مراكز التكلفة على كل سطر…"
    },
    {
      id: "prj2", num: 38,
      title: "مشروع تنفيذ ٢: نقاط بيع POS",
      en: "Project 2: Point of Sale",
      planned: true,
      desc: "إعداد نقطة بيع كاملة: مخزن ودفتر يومية وطرق دفع، جلسة تفتح وتتقفل بجرد، بيع ومردود، وضريبة وإيصال مطبوع"
    },
    {
      id: "prj3", num: 39,
      title: "مشروع تنفيذ ٣: التصنيع والتكاليف",
      en: "Project 3: Manufacturing & Costing",
      planned: true,
      desc: "من قائمة المكونات لأمر تصنيع لمنتج نهائي بتكلفة حقيقية: مواد + تشغيل + تكاليف غير مباشرة…"
    }
  ];

  part.lessons = part.lessons.concat(lessons);

  /* ترقيم متسلسل لكل المراحل بعد الإضافة */
  var n = 0;
  (S.parts || []).forEach(function (p) {
    (p.lessons || []).forEach(function (l) { if (typeof l.num === "string") return; n += 1; l.num = n; });
  });
})();
