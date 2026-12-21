import type { LocaleLabels } from "../internal/localeLabels.js";

const state = {
  normal: "Normál",
  warning: "Figyelmeztetés",
  alarm: "Riasztás",
  off: "Kikapcsolva",
} as const;

/**
 * Hungarian words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/core";
 * import { hu } from "@once-ui-system/core/locales/hu";
 *
 * <LabelsProvider labels={hu}>{children}</LabelsProvider>
 * ```
 */
export const hu: LocaleLabels = {
  alarms: {
    priority: { critical: "Kritikus", high: "Magas", medium: "Közepes", low: "Alacsony" },
    state: {
      unacknowledged: "Új",
      acknowledged: "Fennálló",
      returned: "Megszűnt, nincs nyugtázva",
      normal: "Normál",
      shelved: "Félretéve",
    },
    acknowledge: "Nyugtázás",
    acknowledgeAll: "Összes nyugtázása",
    announce: (alarm, priority) => `${priority} riasztás: ${alarm.label}`,
    empty: "Nincs riasztás",
    counts: (active, unacknowledged) =>
      `${active} aktív${unacknowledged ? `, ${unacknowledged} nyugtázatlan` : ""}`,
  },
  calendar: {
    today: "Ma",
    previous: "Előző",
    next: "Következő",
    month: "Hónap",
    week: "Hét",
    day: "Nap",
    allDay: "Egész nap",
    more: (count) => `még ${count}`,
    view: "Nézet",
  },
  canvas: {
    canvas: "Vászon",
    zoomIn: "Nagyítás",
    zoomOut: "Kicsinyítés",
    resetZoom: "Nagyítás 100%-ra",
    fit: "Igazítás a mérethez",
  },
  colorInput: {
    remove: "Eltávolítás",
    adjustOpacity: "Átlátszatlanság beállítása",
    opacity: "Átlátszatlanság",
  },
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
    armed: "Nyomd meg újra a megerősítéshez, vagy az Escape-pel megszakíthatod.",
    holding: "Tartsd lenyomva…",
  },
  datePicker: {
    previousMonth: "Előző hónap",
    nextMonth: "Következő hónap",
    month: (month) => `Hónap: ${month}, hónap módosítása`,
    year: (year) => `Év: ${year}, év módosítása`,
    backToCalendar: "Vissza a naptárhoz",
    apply: "Alkalmaz",
    hours: "Óra",
    minutes: "Perc",
  },
  kbar: {
    dialog: "Parancspaletta",
    results: "Találatok",
    noResults: "Nincs találat",
    navigate: "Mozgás",
    goTo: "Ugrás",
    all: "Mind",
    tabs: "Szakaszok",
    preview: "Előnézet",
  },
  map: {
    map: "Térkép",
    zoomIn: "Nagyítás",
    zoomOut: "Kicsinyítés",
    unavailable: "A térkép nem tölthető be ebben a böngészőben.",
  },
  mediaLibrary: {
    allMedia: "Minden média",
    folders: "Mappák",
    newFolder: "Új mappa",
    search: "Keresés",
    upload: "Feltöltés",
    dropToUpload: "Engedd el a fájlokat a feltöltéshez",
    uploading: "Feltöltés…",
    emptyTitle: "Még nincs itt semmi",
    emptyDescription: "Tölts fel képeket és videókat, vagy húzd ide, illetve illeszd be őket.",
    noResultsTitle: "Nincs találat",
    noResultsDescription: "Próbálj másik nevet, vagy nézz meg egy másik mappát.",
    loadFailed: "A médiatár nem tölthető be.",
    retry: "Újra",
    actions: "Műveletek",
    rename: "Átnevezés",
    moveTo: "Áthelyezés ide",
    topLevel: "Legfelső szint",
    delete: "Törlés",
    cancel: "Mégse",
    save: "Mentés",
    create: "Létrehozás",
    name: "Név",
    folderName: "Mappa neve",
    renameFolder: "Mappa átnevezése",
    deleteFolder: "Mappa törlése",
    deleteFolderDescription: (name) => `A(z) „${name}” mappa és a benne lévő mappák törlődnek.`,
    deleteTitle: (count) => (count === 1 ? "Törlöd ezt a fájlt?" : `Törlöd ezt a ${count} fájlt?`),
    deleteDescription: (count) =>
      count === 1
        ? "Kikerül a médiatárból. Az oldalak, amelyek használják, hibásak lehetnek."
        : "Kikerülnek a médiatárból. Az oldalak, amelyek használják őket, hibásak lehetnek.",
    selected: (count) => `${count} kijelölve`,
    clearSelection: "Kijelölés megszüntetése",
    select: (name) => `${name} kijelölése`,
    uploadFailed: (name) => `${name} feltöltése nem sikerült.`,
    notAccepted: (name) => `${name}: ezt a fájlt a médiatár nem fogadja.`,
    actionFailed: "Ez nem sikerült. Semmi sem változott.",
  },
  mediaPicker: {
    title: "Média kiválasztása",
    cancel: "Mégse",
    choose: "Kiválasztás",
    chooseCount: (count) => `${count} kiválasztása`,
    hint: "Dupla kattintással azonnal kiválaszthatsz egy fájlt.",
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
  },
  photoViewer: {
    dialog: "Fotónézegető",
    close: "Fotónézegető bezárása",
    previous: "Előző fotó",
    next: "Következő fotó",
    counter: (current, total) => `${current}. fotó / ${total}`,
    error: "A fotó nem tölthető be",
    retry: "Újra",
  },
  richTextEditor: {
    toolbar: "Formázás",
    bold: "Félkövér",
    italic: "Dőlt",
    underline: "Aláhúzott",
    strike: "Áthúzott",
    code: "Kód",
    heading: "Címsor",
    bulletList: "Felsorolás",
    orderedList: "Számozott lista",
    link: "Hivatkozás",
    unlink: "Hivatkozás eltávolítása",
    undo: "Visszavonás",
    redo: "Mégis",
    linkUrl: "Hivatkozás címe",
    apply: "Alkalmaz",
  },
  scene: {
    scene: "3D nézet",
    unavailable: "A 3D nézet nem tölthető be ebben a böngészőben.",
  },
  schematic: {
    state,
    open: "Nyitva",
    closed: "Zárva",
    stopped: "Leállítva",
    flow: (from, to, link) =>
      `${link.label ? `${link.label}: ` : ""}${from} → ${to}${link.flow ? "" : ", nincs áramlás"}${
        link.state && link.state !== "normal" ? `, ${state[link.state].toLowerCase()}` : ""
      }`,
    flowsHeading: "Áramlások",
  },
  scroller: { previous: "Görgetés vissza", next: "Görgetés tovább" },
  select: { search: "Keresés", clear: "Törlés" },
  sidebar: { resize: "Oldalsáv átméretezése", menu: "Menü" },
  sidebarTrigger: {
    collapse: "Oldalsáv becsukása",
    expand: "Oldalsáv kinyitása",
    menu: "Menü megnyitása",
  },
  sortable: {
    instructions:
      "A Szóközzel felveheted. A nyilakkal mozgathatod, Szóközzel leteheted, Escape-pel megszakíthatod.",
    handle: (item) => (item ? `${item} áthelyezése` : "Áthelyezés"),
    lifted: ({ item, position, total }) => `${item} felvéve, ${position}. a(z) ${total} közül.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position}. a(z) ${total} közül${list ? `, itt: ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} letéve, ${position}. a(z) ${total} közül${list ? `, itt: ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Megszakítva. ${item} visszakerült, ${position}. a(z) ${total} közül.`,
  },
  table: {
    selectAll: "Összes sor kijelölése",
    selectRow: "Sor kijelölése",
    pagination: "Lapozás",
    perPage: "Sor oldalanként",
    search: "Keresés",
    actions: "Műveletek",
    filterAll: "Mind",
    columns: "Oszlopok",
    noResults: "Nincs találat",
    noResultsHint: "Próbálj másik keresést vagy szűrőt",
    clearFilters: "Szűrők törlése",
    results: (count) => `${count} találat`,
    edit: "Szerkesztés",
    sortBy: "Rendezés",
    sortNone: "Alapsorrend",
    ascending: "növekvő",
    descending: "csökkenő",
  },
  tagInput: {
    remove: (tag) => `${tag} címke eltávolítása`,
    removed: (tag) => `${tag} címke eltávolítva`,
  },
  themeSwitcher: { system: "Rendszertéma", dark: "Sötét téma", light: "Világos téma" },
  transformHandles: {
    resize: "Átméretezés: {handle}",
    rotate: "Forgatás",
    handles: {
      n: "felső él",
      ne: "jobb felső sarok",
      e: "jobb oldali él",
      se: "jobb alsó sarok",
      s: "alsó él",
      sw: "bal alsó sarok",
      w: "bal oldali él",
      nw: "bal felső sarok",
    },
  },
  workspacePanel: {
    tabs: "Megnyitott elemek",
    close: (title) => `${title} bezárása`,
    mode: "Nézet",
    preview: "Előnézet",
    edit: "Szerkesztés",
    expand: "Kinyitás",
    collapse: "Beszélgetés mutatása",
    openEditor: "Teljes szerkesztő",
  },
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
};

export default hu;
