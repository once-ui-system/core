import type { LocaleLabels } from "../labels/useLabels";

/**
 * Arabic words for every component that writes its own. Arabic reads right to left:
 * turn that on with React Native's `I18nManager` as well.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/native";
 * import { ar } from "@once-ui-system/native/locales/ar";
 *
 * <LabelsProvider labels={ar}>{children}</LabelsProvider>
 * ```
 */
export const ar: LocaleLabels = {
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
    armed: "اضغط مرة أخرى للتأكيد.",
    holding: "واصل الضغط…",
    hold: (label) => (label ? `اضغط مطولًا: ${label}` : "اضغط مطولًا للتأكيد"),
  },
  datePicker: {
    previousMonth: "الشهر السابق",
    nextMonth: "الشهر التالي",
  },
  infiniteScroll: {
    loading: "جارٍ التحميل",
    failed: "تعذّر تحميل المزيد",
    retry: "إعادة المحاولة",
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
    page: (page) => `الصفحة ${page}`,
  },
  photoViewer: {
    dialog: "عارض الصور",
    close: "إغلاق عارض الصور",
    previous: "الصورة السابقة",
    next: "الصورة التالية",
    counter: (current, total) => `الصورة ${current} من ${total}`,
    error: "تعذّر تحميل هذه الصورة",
    retry: "إعادة المحاولة",
    zoomIn: "انقر مرتين للتكبير",
    zoomOut: "انقر مرتين للتصغير",
  },
  rowActions: {
    menu: (row) => (row ? `المزيد من الإجراءات: ${row}` : "المزيد من الإجراءات"),
    rename: "إعادة التسمية",
    field: (row) => (row ? `إعادة تسمية ${row}` : "إعادة التسمية"),
  },
  select: { noResults: "لا توجد نتائج", search: "بحث", clear: "مسح" },
  sortable: {
    handle: (item) => (item ? `إعادة ترتيب ${item}` : "إعادة ترتيب"),
    lifted: ({ item, position, total }) => `تم التقاط ${item}، ${position} من ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}، ${position} من ${total}${list ? ` في ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `تم إفلات ${item} في ${position} من ${total}${list ? ` في ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `تم الإلغاء. عاد ${item} إلى ${position} من ${total}.`,
    moveBack: (direction) => (direction === "row" ? "نقل إلى اليسار" : "نقل إلى الأعلى"),
    moveForward: (direction) => (direction === "row" ? "نقل إلى اليمين" : "نقل إلى الأسفل"),
  },
  tagInput: {
    remove: (tag) => `إزالة الوسم ${tag}`,
    removed: (tag) => `أُزيل الوسم ${tag}`,
  },
  themeSwitcher: { system: "سمة النظام", dark: "السمة الداكنة", light: "السمة الفاتحة" },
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
  table: { search: "بحث", noResults: "لا توجد نتائج", sort: "الترتيب حسب هذا العمود" },
  avatar: { name: (name) => (name ? `صورة ${name}` : "صورة الملف الشخصي") },
  breadcrumbs: { more: (count) => `عرض المزيد (${count})` },
  carousel: {
    previous: "الشريحة السابقة",
    next: "الشريحة التالية",
    slide: (position) => `الشريحة ${position}`,
  },
  charts: {
    empty: "لا توجد بيانات للفترة المحددة",
    error: "حدث خطأ أثناء جلب البيانات",
    noData: "لا توجد بيانات بعد",
    other: "أخرى",
    gauge: "مقياس",
    trend: (from, to, high, low) =>
      `التغيّر من ${from} إلى ${to}، الأعلى ${high}${low === undefined ? "" : `، الأدنى ${low}`}`,
    value: (value) => `القيمة ${value}`,
  },
  chat: {
    placeholder: "اكتب رسالة",
    message: "رسالة",
    send: "إرسال",
    attach: "إرفاق ملفات",
    removeAttachment: (fileName) => `إزالة ${fileName}`,
    messages: "الرسائل",
    jump: "الانتقال إلى الأحدث",
    typing: "يكتب",
    status: {
      sending: "جارٍ الإرسال…",
      sent: "أُرسلت",
      delivered: "سُلّمت",
      read: "قُرئت",
      failed: "لم تُرسل",
    },
    retry: "إعادة المحاولة",
    react: "تفاعل",
    showActions: "عرض الإجراءات",
  },
  codeBlock: { copy: "نسخ الشيفرة", copied: "تم النسخ", reload: "إعادة التحميل" },
  conversationItem: {
    unread: (count) => (count === true ? "غير مقروءة" : `رسائل غير مقروءة: ${count}`),
    typing: "يكتب…",
  },
  emojiPicker: {
    title: "الرموز التعبيرية",
    search: "البحث في الرموز التعبيرية",
    empty: "لا توجد نتائج",
    categories: {
      smileys: "وجوه وأشخاص",
      animals: "حيوانات",
      food: "طعام",
      activities: "أنشطة",
      travel: "سفر",
      objects: "أشياء",
      symbols: "رموز",
      flags: "أعلام",
    },
  },
  feedback: { hide: "إخفاء", close: "إغلاق التنبيه" },
  form: { errors: "تحقّق من الحقول المميّزة" },
  infoTip: { label: "مزيد من المعلومات" },
  input: { showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور" },
  mascot: {
    idle: "المساعد",
    listening: "المساعد يستمع",
    thinking: "المساعد يفكّر",
    speaking: "المساعد يتحدث",
    sleeping: "المساعد نائم",
  },
  notificationBell: { label: "الإشعارات", unread: (count) => `غير مقروءة: ${count}` },
  notificationPanel: {
    title: "الإشعارات",
    markAllRead: "تحديد الكل كمقروء",
    close: "إغلاق",
    viewAll: "عرض الكل",
    retry: "إعادة المحاولة",
    today: "اليوم",
    yesterday: "أمس",
    thisWeek: "هذا الأسبوع",
    earlier: "سابقًا",
    empty: "لا إشعارات جديدة",
    archive: "أرشفة",
    restore: "استعادة",
    unread: "غير مقروء",
  },
  numberInput: { decrease: "إنقاص القيمة", increase: "زيادة القيمة" },
  overlay: { close: "إغلاق" },
  reactions: { add: "إضافة تفاعل", group: "التفاعلات" },
  searchInput: { placeholder: "بحث", clear: "مسح البحث" },
  spinner: { loading: "جارٍ التحميل" },
  tabBar: { more: "المزيد", unread: (count) => `غير مقروءة: ${count}` },
  tag: { remove: (tag) => (tag ? `إزالة ${tag}` : "إزالة") },
  workingIndicator: { label: "قيد العمل" },
};

export default ar;
