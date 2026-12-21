import type { LocaleLabels } from "../internal/localeLabels.js";

const state = {
  normal: "Normal",
  warning: "Warnung",
  alarm: "Alarm",
  off: "Aus",
} as const;

/**
 * German words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/core";
 * import { de } from "@once-ui-system/core/locales/de";
 *
 * <LabelsProvider labels={de}>{children}</LabelsProvider>
 * ```
 */
export const de: LocaleLabels = {
  alarms: {
    priority: { critical: "Kritisch", high: "Hoch", medium: "Mittel", low: "Niedrig" },
    state: {
      unacknowledged: "Neu",
      acknowledged: "Anstehend",
      returned: "Gegangen, nicht quittiert",
      normal: "Normal",
      shelved: "Zurückgestellt",
    },
    acknowledge: "Quittieren",
    acknowledgeAll: "Alle quittieren",
    announce: (alarm, priority) => `Alarm, ${priority}: ${alarm.label}`,
    empty: "Keine Alarme",
    counts: (active, unacknowledged) =>
      `${active} aktiv${unacknowledged ? `, ${unacknowledged} nicht quittiert` : ""}`,
  },
  calendar: {
    today: "Heute",
    previous: "Zurück",
    next: "Weiter",
    month: "Monat",
    week: "Woche",
    day: "Tag",
    allDay: "Ganztägig",
    more: (count) => `${count} weitere`,
    view: "Ansicht",
  },
  canvas: {
    canvas: "Arbeitsfläche",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    resetZoom: "Auf 100 % zoomen",
    fit: "Einpassen",
  },
  colorInput: {
    remove: "Entfernen",
    adjustOpacity: "Deckkraft anpassen",
    opacity: "Deckkraft",
  },
  colorPicker: {
    area: "Sättigung und Helligkeit",
    hue: "Farbton",
    alpha: "Deckkraft",
    eyeDropper: "Farbe vom Bildschirm aufnehmen",
    format: "Format",
    red: "Rot",
    green: "Grün",
    blue: "Blau",
    swatches: "Farbfelder",
    brand: "Marke",
    accent: "Akzent",
    neutral: "Neutral",
  },
  combobox: { loading: "Wird geladen…" },
  confirmButton: {
    confirm: "Zum Bestätigen erneut drücken",
    armed: "Zum Bestätigen erneut drücken, oder Escape zum Abbrechen.",
    holding: "Gedrückt halten…",
  },
  datePicker: {
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    month: (month) => `Monat: ${month}, Monat ändern`,
    year: (year) => `Jahr: ${year}, Jahr ändern`,
    backToCalendar: "Zurück zum Kalender",
    apply: "Übernehmen",
    hours: "Stunden",
    minutes: "Minuten",
  },
  kbar: {
    dialog: "Befehlspalette",
    results: "Ergebnisse",
    noResults: "Keine Ergebnisse",
    navigate: "Navigieren",
    goTo: "Öffnen",
    all: "Alle",
    tabs: "Bereiche",
    preview: "Vorschau",
  },
  map: {
    map: "Karte",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    unavailable: "Die Karte konnte in diesem Browser nicht geladen werden.",
  },
  mediaLibrary: {
    allMedia: "Alle Medien",
    folders: "Ordner",
    newFolder: "Neuer Ordner",
    search: "Suchen",
    upload: "Hochladen",
    dropToUpload: "Dateien zum Hochladen ablegen",
    uploading: "Wird hochgeladen",
    emptyTitle: "Noch nichts hier",
    emptyDescription: "Lade Bilder und Videos hoch, oder lege sie hier ab oder füge sie ein.",
    noResultsTitle: "Keine Treffer",
    noResultsDescription: "Versuche einen anderen Namen oder sieh in einem anderen Ordner nach.",
    loadFailed: "Die Mediathek konnte nicht geladen werden.",
    retry: "Erneut versuchen",
    actions: "Aktionen",
    rename: "Umbenennen",
    moveTo: "Verschieben nach",
    topLevel: "Oberste Ebene",
    delete: "Löschen",
    cancel: "Abbrechen",
    save: "Speichern",
    create: "Erstellen",
    name: "Name",
    folderName: "Ordnername",
    renameFolder: "Ordner umbenennen",
    deleteFolder: "Ordner löschen",
    deleteFolderDescription: (name) => `„${name}“ und die Ordner darin werden gelöscht.`,
    deleteTitle: (count) => (count === 1 ? "Diese Datei löschen?" : `${count} Dateien löschen?`),
    deleteDescription: (count) =>
      count === 1
        ? "Sie wird aus der Mediathek entfernt. Seiten, die sie verwenden, funktionieren dann womöglich nicht mehr."
        : "Sie werden aus der Mediathek entfernt. Seiten, die sie verwenden, funktionieren dann womöglich nicht mehr.",
    selected: (count) => `${count} ausgewählt`,
    clearSelection: "Auswahl aufheben",
    select: (name) => `${name} auswählen`,
    uploadFailed: (name) => `${name} konnte nicht hochgeladen werden.`,
    notAccepted: (name) => `${name} ist kein Dateityp, den diese Mediathek annimmt.`,
    actionFailed: "Das hat nicht geklappt. Nichts wurde geändert.",
  },
  mediaPicker: {
    title: "Medien auswählen",
    cancel: "Abbrechen",
    choose: "Auswählen",
    chooseCount: (count) => `${count} auswählen`,
    hint: "Doppelklicke auf eine Datei, um sie sofort auszuwählen.",
  },
  otpInput: {
    group: "Einmalcode",
    digit: (position, length) => `Ziffer ${position} von ${length}`,
  },
  pagination: {
    previous: "Vorherige Seite",
    next: "Nächste Seite",
    first: "Erste Seite",
    last: "Letzte Seite",
    perPage: "Pro Seite",
  },
  photoViewer: {
    dialog: "Fotoansicht",
    close: "Fotoansicht schließen",
    previous: "Vorheriges Foto",
    next: "Nächstes Foto",
    counter: (current, total) => `Foto ${current} von ${total}`,
    error: "Dieses Foto konnte nicht geladen werden",
    retry: "Erneut versuchen",
  },
  richTextEditor: {
    toolbar: "Formatierung",
    bold: "Fett",
    italic: "Kursiv",
    underline: "Unterstrichen",
    strike: "Durchgestrichen",
    code: "Code",
    heading: "Überschrift",
    bulletList: "Aufzählung",
    orderedList: "Nummerierte Liste",
    link: "Link",
    unlink: "Link entfernen",
    undo: "Rückgängig",
    redo: "Wiederholen",
    linkUrl: "Linkadresse",
    apply: "Übernehmen",
  },
  scene: {
    scene: "3D-Ansicht",
    unavailable: "Die 3D-Ansicht konnte in diesem Browser nicht geladen werden.",
  },
  schematic: {
    state,
    open: "Offen",
    closed: "Geschlossen",
    stopped: "Gestoppt",
    flow: (from, to, link) =>
      `${link.label ? `${link.label}: ` : ""}${from} nach ${to}${link.flow ? "" : ", kein Durchfluss"}${
        link.state && link.state !== "normal" ? `, ${state[link.state]}` : ""
      }`,
    flowsHeading: "Flüsse",
  },
  scroller: { previous: "Zurückscrollen", next: "Weiterscrollen" },
  select: { search: "Suchen", clear: "Leeren" },
  sidebar: { resize: "Seitenleiste anpassen", menu: "Menü" },
  sidebarTrigger: {
    collapse: "Seitenleiste einklappen",
    expand: "Seitenleiste ausklappen",
    menu: "Menü öffnen",
  },
  sortable: {
    instructions:
      "Leertaste zum Aufnehmen. Mit den Pfeiltasten verschieben, Leertaste zum Ablegen, Escape zum Abbrechen.",
    handle: (item) => (item ? `${item} verschieben` : "Verschieben"),
    lifted: ({ item, position, total }) => `${item} aufgenommen, ${position} von ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} von ${total}${list ? ` in ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} abgelegt an ${position} von ${total}${list ? ` in ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Abgebrochen. ${item} ist wieder an ${position} von ${total}.`,
  },
  table: {
    selectAll: "Alle Zeilen auswählen",
    selectRow: "Zeile auswählen",
    pagination: "Seitennavigation",
    perPage: "Zeilen pro Seite",
    search: "Suchen",
    actions: "Aktionen",
    filterAll: "Alle",
    columns: "Spalten",
    noResults: "Keine Ergebnisse",
    noResultsHint: "Versuche eine andere Suche oder einen anderen Filter",
    clearFilters: "Filter zurücksetzen",
    results: (count) => (count === 1 ? "1 Ergebnis" : `${count} Ergebnisse`),
    edit: "Bearbeiten",
    sortBy: "Sortieren nach",
    sortNone: "Standardreihenfolge",
    ascending: "aufsteigend",
    descending: "absteigend",
  },
  tagInput: {
    remove: (tag) => `Tag ${tag} entfernen`,
    removed: (tag) => `Tag ${tag} entfernt`,
  },
  themeSwitcher: { system: "Systemdesign", dark: "Dunkles Design", light: "Helles Design" },
  transformHandles: {
    resize: "Größe ändern an {handle}",
    rotate: "Drehen",
    handles: {
      n: "der oberen Kante",
      ne: "der oberen rechten Ecke",
      e: "der rechten Kante",
      se: "der unteren rechten Ecke",
      s: "der unteren Kante",
      sw: "der unteren linken Ecke",
      w: "der linken Kante",
      nw: "der oberen linken Ecke",
    },
  },
  workspacePanel: {
    tabs: "Geöffnete Elemente",
    close: (title) => `${title} schließen`,
    mode: "Ansicht",
    preview: "Vorschau",
    edit: "Bearbeiten",
    expand: "Erweitern",
    collapse: "Unterhaltung anzeigen",
    openEditor: "Vollständiger Editor",
  },
  workspaceSwitcher: {
    title: "Arbeitsbereiche",
    current: "Aktuell",
    search: "Suchen",
    noMatch: "Keine Treffer",
    empty: "Noch keine",
    loading: "Wird geladen",
    pick: "Arbeitsbereich wählen",
    create: "Neuer Arbeitsbereich",
  },
};

export default de;
