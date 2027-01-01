import type { LocaleLabels } from "../internal/localeLabels.js";

const state = {
  normal: "عادي",
  warning: "تحذير",
  alarm: "إنذار",
  off: "متوقف",
} as const;

/**
 * Arabic words for every component that writes its own. Arabic reads right
 * to left: set `dir="rtl"` (and `lang="ar"`) on `<html>` as well.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/core";
 * import { ar } from "@once-ui-system/core/locales/ar";
 *
 * <LabelsProvider labels={ar}>{children}</LabelsProvider>
 * ```
 */
export const ar: LocaleLabels = {
  alarms: {
    priority: { critical: "حرج", high: "مرتفع", medium: "متوسط", low: "منخفض" },
    state: {
      unacknowledged: "جديد",
      acknowledged: "قائم",
      returned: "زال، دون إقرار",
      normal: "عادي",
      shelved: "مؤجَّل",
    },
    acknowledge: "إقرار",
    acknowledgeAll: "إقرار الكل",
    announce: (alarm, priority) => `إنذار ${priority}: ${alarm.label}`,
    empty: "لا توجد إنذارات",
    counts: (active, unacknowledged) =>
      `${active} نشط${unacknowledged ? `، ${unacknowledged} دون إقرار` : ""}`,
  },
  calendar: {
    today: "اليوم",
    previous: "السابق",
    next: "التالي",
    month: "شهر",
    week: "أسبوع",
    day: "يوم",
    allDay: "طوال اليوم",
    more: (count) => `${count} أخرى`,
    view: "العرض",
  },
  canvas: {
    canvas: "لوحة الرسم",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    resetZoom: "تكبير إلى 100%",
    fit: "ملاءمة العرض",
  },
  colorInput: {
    remove: "إزالة",
    adjustOpacity: "ضبط العتامة",
    opacity: "العتامة",
  },
  colorPicker: {
    area: "التشبع والسطوع",
    hue: "تدرّج اللون",
    alpha: "العتامة",
    eyeDropper: "التقاط لون من الشاشة",
    format: "الصيغة",
    red: "أحمر",
    green: "أخضر",
    blue: "أزرق",
    swatches: "عينات الألوان",
    brand: "العلامة",
    accent: "التمييز",
    neutral: "محايد",
  },
  combobox: { loading: "جارٍ التحميل…" },
  confirmButton: {
    confirm: "اضغط مرة أخرى للتأكيد",
    armed: "اضغط مرة أخرى للتأكيد، أو Escape للإلغاء.",
    holding: "واصل الضغط…",
  },
  datePicker: {
    previousMonth: "الشهر السابق",
    nextMonth: "الشهر التالي",
    month: (month) => `الشهر: ${month}، تغيير الشهر`,
    year: (year) => `السنة: ${year}، تغيير السنة`,
    backToCalendar: "العودة إلى التقويم",
    apply: "تطبيق",
    hours: "الساعات",
    minutes: "الدقائق",
  },
  kbar: {
    dialog: "لوحة الأوامر",
    results: "النتائج",
    noResults: "لا توجد نتائج",
    navigate: "تنقّل",
    goTo: "فتح",
    all: "الكل",
    tabs: "الأقسام",
    preview: "معاينة",
  },
  map: {
    map: "خريطة",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    unavailable: "تعذّر تحميل الخريطة في هذا المتصفح.",
  },
  mediaLibrary: {
    allMedia: "كل الوسائط",
    folders: "المجلدات",
    newFolder: "مجلد جديد",
    search: "بحث",
    upload: "رفع",
    dropToUpload: "أفلت الملفات لرفعها",
    uploading: "جارٍ الرفع",
    emptyTitle: "لا شيء هنا بعد",
    emptyDescription: "ارفع صورًا ومقاطع فيديو، أو أفلتها أو الصقها هنا.",
    noResultsTitle: "لا توجد نتائج مطابقة",
    noResultsDescription: "جرّب اسمًا آخر، أو ابحث في مجلد آخر.",
    loadFailed: "تعذّر تحميل المكتبة.",
    retry: "إعادة المحاولة",
    actions: "إجراءات",
    rename: "إعادة تسمية",
    moveTo: "نقل إلى",
    topLevel: "المستوى الأعلى",
    delete: "حذف",
    cancel: "إلغاء",
    save: "حفظ",
    create: "إنشاء",
    name: "الاسم",
    folderName: "اسم المجلد",
    renameFolder: "إعادة تسمية المجلد",
    deleteFolder: "حذف المجلد",
    deleteFolderDescription: (name) => `سيُحذف «${name}» والمجلدات التي بداخله.`,
    deleteTitle: (count) => (count === 1 ? "حذف هذا الملف؟" : `حذف ${count} ملفات؟`),
    deleteDescription: (count) =>
      count === 1
        ? "سيُزال من المكتبة. قد تتعطل الصفحات التي تستخدمه."
        : "ستُزال من المكتبة. قد تتعطل الصفحات التي تستخدمها.",
    selected: (count) => `تم تحديد ${count}`,
    clearSelection: "مسح التحديد",
    select: (name) => `تحديد ${name}`,
    uploadFailed: (name) => `تعذّر رفع ${name}.`,
    notAccepted: (name) => `${name} ليس ملفًا تقبله هذه المكتبة.`,
    actionFailed: "لم ينجح ذلك. لم يتغير شيء.",
  },
  mediaPicker: {
    title: "اختيار وسائط",
    cancel: "إلغاء",
    choose: "اختيار",
    chooseCount: (count) => `اختيار ${count}`,
    hint: "انقر نقرًا مزدوجًا على ملف لاختياره مباشرة.",
  },
  otpInput: {
    group: "رمز لمرة واحدة",
    digit: (position, length) => `الرقم ${position} من ${length}`,
  },
  pagination: {
    previous: "الصفحة السابقة",
    next: "الصفحة التالية",
    first: "الصفحة الأولى",
    last: "الصفحة الأخيرة",
    perPage: "لكل صفحة",
  },
  photoViewer: {
    dialog: "عارض الصور",
    close: "إغلاق عارض الصور",
    previous: "الصورة السابقة",
    next: "الصورة التالية",
    counter: (current, total) => `الصورة ${current} من ${total}`,
    error: "تعذّر تحميل هذه الصورة",
    retry: "إعادة المحاولة",
  },
  quoteShare: {
    toolbar: "مشاركة الاقتباس",
    copy: "نسخ الاقتباس",
    share: "مشاركة الاقتباس",
    copied: "تم نسخ الاقتباس",
    copyFailed: "تعذّر نسخ الاقتباس",
    hint: "اضغط Tab لمشاركة النص المحدد",
  },
  richTextEditor: {
    toolbar: "التنسيق",
    bold: "غامق",
    italic: "مائل",
    underline: "تسطير",
    strike: "يتوسطه خط",
    code: "شيفرة",
    heading: "عنوان",
    bulletList: "قائمة نقطية",
    orderedList: "قائمة مرقّمة",
    link: "رابط",
    unlink: "إزالة الرابط",
    undo: "تراجع",
    redo: "إعادة",
    linkUrl: "عنوان الرابط",
    apply: "تطبيق",
  },
  infiniteScroll: {
    loading: "جارٍ التحميل",
    failed: "تعذّر تحميل المزيد",
    retry: "إعادة المحاولة",
  },
  rowActions: {
    menu: (row) => (row ? `المزيد من الإجراءات: ${row}` : "المزيد من الإجراءات"),
    rename: "إعادة التسمية",
    field: (row) => (row ? `إعادة تسمية ${row}` : "إعادة التسمية"),
  },
  scene: {
    scene: "عرض ثلاثي الأبعاد",
    unavailable: "تعذّر تحميل العرض ثلاثي الأبعاد في هذا المتصفح.",
  },
  schematic: {
    state,
    open: "مفتوح",
    closed: "مغلق",
    stopped: "متوقف",
    flow: (from, to, link) =>
      `${link.label ? `${link.label}: ` : ""}من ${from} إلى ${to}${link.flow ? "" : "، دون تدفق"}${
        link.state && link.state !== "normal" ? `، ${state[link.state]}` : ""
      }`,
    flowsHeading: "التدفقات",
  },
  scroller: { previous: "التمرير للخلف", next: "التمرير للأمام" },
  select: { search: "بحث", clear: "مسح" },
  sidebar: { resize: "تغيير حجم الشريط الجانبي", menu: "القائمة" },
  sidebarTrigger: {
    collapse: "طي الشريط الجانبي",
    expand: "توسيع الشريط الجانبي",
    menu: "فتح القائمة",
  },
  sortable: {
    instructions:
      "اضغط مفتاح المسافة للالتقاط. استخدم الأسهم للتحريك، والمسافة للإفلات، وEscape للإلغاء.",
    handle: (item) => (item ? `إعادة ترتيب ${item}` : "إعادة ترتيب"),
    lifted: ({ item, position, total }) => `تم التقاط ${item}، ${position} من ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}، ${position} من ${total}${list ? ` في ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `تم إفلات ${item} في ${position} من ${total}${list ? ` في ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `تم الإلغاء. عاد ${item} إلى ${position} من ${total}.`,
  },
  soundSettings: { sounds: "الأصوات", volume: "مستوى الصوت" },
  table: {
    selectAll: "تحديد كل الصفوف",
    selectRow: "تحديد الصف",
    pagination: "ترقيم الصفحات",
    perPage: "صفوف لكل صفحة",
    search: "بحث",
    actions: "إجراءات",
    filterAll: "الكل",
    columns: "الأعمدة",
    noResults: "لا توجد نتائج",
    noResultsHint: "جرّب بحثًا أو عامل تصفية مختلفًا",
    clearFilters: "مسح عوامل التصفية",
    results: (count) => (count === 1 ? "نتيجة واحدة" : `${count} نتائج`),
    edit: "تعديل",
    sortBy: "ترتيب حسب",
    sortNone: "الترتيب الافتراضي",
    ascending: "تصاعدي",
    descending: "تنازلي",
  },
  tagInput: {
    remove: (tag) => `إزالة الوسم ${tag}`,
    removed: (tag) => `أُزيل الوسم ${tag}`,
  },
  themeSwitcher: { system: "سمة النظام", dark: "السمة الداكنة", light: "السمة الفاتحة" },
  transformHandles: {
    resize: "تغيير الحجم من {handle}",
    rotate: "تدوير",
    handles: {
      n: "الحافة العلوية",
      ne: "الزاوية العلوية اليمنى",
      e: "الحافة اليمنى",
      se: "الزاوية السفلية اليمنى",
      s: "الحافة السفلية",
      sw: "الزاوية السفلية اليسرى",
      w: "الحافة اليسرى",
      nw: "الزاوية العلوية اليسرى",
    },
  },
  workspacePanel: {
    tabs: "العناصر المفتوحة",
    close: (title) => `إغلاق ${title}`,
    mode: "العرض",
    preview: "معاينة",
    edit: "تعديل",
    expand: "توسيع",
    collapse: "إظهار المحادثة",
    openEditor: "المحرر الكامل",
  },
  workspaceSwitcher: {
    title: "مساحات العمل",
    current: "الحالية",
    search: "بحث",
    noMatch: "لا توجد نتائج مطابقة",
    empty: "لا يوجد شيء بعد",
    loading: "جارٍ التحميل",
    pick: "اختر مساحة عمل",
    create: "مساحة عمل جديدة",
  },
};

export default ar;
