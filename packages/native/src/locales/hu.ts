import type { LocaleLabels } from "../labels/useLabels";

/**
 * Hungarian words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/native";
 * import { hu } from "@once-ui-system/native/locales/hu";
 *
 * <LabelsProvider labels={hu}>{children}</LabelsProvider>
 * ```
 */
export const hu: LocaleLabels = {
  colorPicker: {
    area: "Telítettség és fényerő",
    hue: "Színárnyalat",
    alpha: "Átlátszatlanság",
    eyeDropper: "Szín felvétele a képernyőről",
    format: "Formátum",
    red: "Vörös",
    green: "Zöld",
    blue: "Kék",
    swatches: "Színminták",
    brand: "Márka",
    accent: "Kiemelés",
    neutral: "Semleges",
  },
  combobox: { loading: "Betöltés…" },
  confirmButton: {
    confirm: "Nyomd meg újra a megerősítéshez",
    armed: "Nyomd meg újra a megerősítéshez.",
    holding: "Tartsd lenyomva…",
    hold: (label) => (label ? `Tartsd lenyomva: ${label}` : "Tartsd lenyomva a megerősítéshez"),
  },
  datePicker: {
    previousMonth: "Előző hónap",
    nextMonth: "Következő hónap",
  },
  infiniteScroll: {
    loading: "Betöltés",
    failed: "A továbbiak betöltése nem sikerült",
    retry: "Újra",
  },
  otpInput: {
    group: "Egyszer használatos kód",
    digit: (position, length) => `A(z) ${length} jegyű kód ${position}. számjegye`,
  },
  pagination: {
    previous: "Előző oldal",
    next: "Következő oldal",
    first: "Első oldal",
    last: "Utolsó oldal",
    perPage: "Oldalanként",
    page: (page) => `${page}. oldal`,
  },
  photoViewer: {
    dialog: "Fotónézegető",
    close: "Fotónézegető bezárása",
    previous: "Előző fotó",
    next: "Következő fotó",
    counter: (current, total) => `${current}. fotó / ${total}`,
    error: "A fotó nem tölthető be",
    retry: "Újra",
    zoomIn: "Nagyítás dupla koppintással",
    zoomOut: "Kicsinyítés dupla koppintással",
  },
  rowActions: {
    menu: (row) => (row ? `${row}: további műveletek` : "További műveletek"),
    rename: "Átnevezés",
    field: (row) => (row ? `${row} átnevezése` : "Átnevezés"),
  },
  select: { noResults: "Nincs találat", search: "Keresés", clear: "Törlés" },
  sortable: {
    handle: (item) => (item ? `${item} áthelyezése` : "Áthelyezés"),
    lifted: ({ item, position, total }) => `${item} felvéve, ${position}. a(z) ${total} közül.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position}. a(z) ${total} közül${list ? `, itt: ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} letéve, ${position}. a(z) ${total} közül${list ? `, itt: ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Megszakítva. ${item} visszakerült, ${position}. a(z) ${total} közül.`,
    moveBack: (direction) => (direction === "row" ? "Mozgatás balra" : "Mozgatás feljebb"),
    moveForward: (direction) => (direction === "row" ? "Mozgatás jobbra" : "Mozgatás lejjebb"),
  },
  tagInput: {
    remove: (tag) => `${tag} címke eltávolítása`,
    removed: (tag) => `${tag} címke eltávolítva`,
  },
  themeSwitcher: { system: "Rendszertéma", dark: "Sötét téma", light: "Világos téma" },
  workspaceSwitcher: {
    title: "Munkaterületek",
    current: "Jelenlegi",
    search: "Keresés",
    noMatch: "Nincs találat",
    empty: "Még nincs egy sem",
    loading: "Betöltés",
    pick: "Válassz munkaterületet",
    create: "Új munkaterület",
  },
  table: {
    search: "Keresés",
    noResults: "Nincs találat",
    sort: "Rendezés e szerint az oszlop szerint",
  },
  avatar: { name: (name) => (name ? `${name} profilképe` : "Profilkép") },
  breadcrumbs: { more: (count) => `Még ${count} megjelenítése` },
  carousel: {
    previous: "Előző dia",
    next: "Következő dia",
    slide: (position) => `${position}. dia`,
  },
  charts: {
    empty: "Nincs adat a kiválasztott időszakra",
    error: "Hiba történt az adatok lekérésekor",
    noData: "Még nincs adat",
    other: "Egyéb",
    gauge: "Mérő",
    trend: (from, to, high, low) =>
      `Alakulás: ${from} értékről ${to} értékre, legmagasabb ${high}${low === undefined ? "" : `, legalacsonyabb ${low}`}`,
    value: (value) => `Érték: ${value}`,
  },
  chat: {
    placeholder: "Írj üzenetet",
    message: "Üzenet",
    send: "Küldés",
    attach: "Fájlok csatolása",
    removeAttachment: (fileName) => `${fileName} eltávolítása`,
    messages: "Üzenetek",
    jump: "Ugrás a legújabbhoz",
    typing: "Gépel",
    status: {
      sending: "Küldés…",
      sent: "Elküldve",
      delivered: "Kézbesítve",
      read: "Elolvasva",
      failed: "Nem sikerült elküldeni",
    },
    retry: "Újra",
    react: "Reagálás",
    showActions: "Műveletek megjelenítése",
  },
  codeBlock: { copy: "Kód másolása", copied: "Másolva", reload: "Újratöltés" },
  conversationItem: {
    unread: (count) => (count === true ? "Olvasatlan" : `${count} olvasatlan üzenet`),
    typing: "gépel…",
  },
  emojiPicker: {
    title: "Emoji",
    search: "Emojik keresése",
    empty: "Nincs találat",
    categories: {
      smileys: "Arcok és emberek",
      animals: "Állatok",
      food: "Ételek",
      activities: "Tevékenységek",
      travel: "Utazás",
      objects: "Tárgyak",
      symbols: "Szimbólumok",
      flags: "Zászlók",
    },
  },
  feedback: { hide: "Elrejtés", close: "Figyelmeztetés bezárása" },
  form: { errors: "Ellenőrizd a kiemelt mezőket" },
  infoTip: { label: "További információ" },
  input: { showPassword: "Jelszó megjelenítése", hidePassword: "Jelszó elrejtése" },
  mascot: {
    idle: "Asszisztens",
    listening: "Asszisztens, figyel",
    thinking: "Asszisztens, gondolkodik",
    speaking: "Asszisztens, beszél",
    sleeping: "Asszisztens, alszik",
  },
  notificationBell: { label: "Értesítések", unread: (count) => `${count} olvasatlan` },
  notificationPanel: {
    title: "Értesítések",
    markAllRead: "Összes megjelölése olvasottként",
    close: "Bezárás",
    viewAll: "Összes megtekintése",
    retry: "Újra",
    today: "Ma",
    yesterday: "Tegnap",
    thisWeek: "Ezen a héten",
    earlier: "Korábban",
    empty: "Nincs új értesítés",
    archive: "Archiválás",
    restore: "Visszaállítás",
    unread: "Olvasatlan",
  },
  numberInput: { decrease: "Érték csökkentése", increase: "Érték növelése" },
  overlay: { close: "Bezárás" },
  reactions: { add: "Reakció hozzáadása", group: "Reakciók" },
  searchInput: { placeholder: "Keresés", clear: "Keresés törlése" },
  spinner: { loading: "Betöltés" },
  tabBar: { more: "Továbbiak", unread: (count) => `${count} olvasatlan` },
  tag: { remove: (tag) => (tag ? `${tag} eltávolítása` : "Eltávolítás") },
  workingIndicator: { label: "Dolgozik" },
};

export default hu;
