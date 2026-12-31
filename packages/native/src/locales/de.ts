import type { LocaleLabels } from "../labels/useLabels";

/**
 * German words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/native";
 * import { de } from "@once-ui-system/native/locales/de";
 *
 * <LabelsProvider labels={de}>{children}</LabelsProvider>
 * ```
 */
export const de: LocaleLabels = {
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
    armed: "Zum Bestätigen erneut drücken.",
    holding: "Gedrückt halten…",
    hold: (label) => (label ? `Gedrückt halten: ${label}` : "Zum Bestätigen gedrückt halten"),
  },
  datePicker: {
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
  },
  infiniteScroll: {
    loading: "Wird geladen",
    failed: "Weitere Einträge konnten nicht geladen werden",
    retry: "Erneut versuchen",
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
    page: (page) => `Seite ${page}`,
  },
  photoViewer: {
    dialog: "Fotoansicht",
    close: "Fotoansicht schließen",
    previous: "Vorheriges Foto",
    next: "Nächstes Foto",
    counter: (current, total) => `Foto ${current} von ${total}`,
    error: "Dieses Foto konnte nicht geladen werden",
    retry: "Erneut versuchen",
    zoomIn: "Zum Vergrößern doppelt tippen",
    zoomOut: "Zum Verkleinern doppelt tippen",
  },
  rowActions: {
    menu: (row) => (row ? `Weitere Aktionen für ${row}` : "Weitere Aktionen"),
    rename: "Umbenennen",
    field: (row) => (row ? `${row} umbenennen` : "Umbenennen"),
  },
  select: { noResults: "Keine Ergebnisse", search: "Suchen", clear: "Leeren" },
  sortable: {
    handle: (item) => (item ? `${item} verschieben` : "Verschieben"),
    lifted: ({ item, position, total }) => `${item} aufgenommen, ${position} von ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} von ${total}${list ? ` in ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} abgelegt an ${position} von ${total}${list ? ` in ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Abgebrochen. ${item} ist wieder an ${position} von ${total}.`,
    moveBack: (direction) =>
      direction === "row" ? "Nach links verschieben" : "Nach oben verschieben",
    moveForward: (direction) =>
      direction === "row" ? "Nach rechts verschieben" : "Nach unten verschieben",
  },
  tagInput: {
    remove: (tag) => `Tag ${tag} entfernen`,
    removed: (tag) => `Tag ${tag} entfernt`,
  },
  themeSwitcher: { system: "Systemdesign", dark: "Dunkles Design", light: "Helles Design" },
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
  table: { search: "Suchen", noResults: "Keine Ergebnisse", sort: "Sortiert nach dieser Spalte" },
  avatar: { name: (name) => (name ? `Profilbild von ${name}` : "Profilbild") },
  breadcrumbs: { more: (count) => `${count} weitere anzeigen` },
  carousel: {
    previous: "Vorherige Folie",
    next: "Nächste Folie",
    slide: (position) => `Folie ${position}`,
  },
  charts: {
    empty: "Keine Daten für den gewählten Zeitraum",
    error: "Beim Laden der Daten ist ein Fehler aufgetreten",
    noData: "Noch keine Daten",
    other: "Sonstige",
    gauge: "Messanzeige",
    trend: (from, to, high, low) =>
      `Verlauf von ${from} bis ${to}, höchster Wert ${high}${low === undefined ? "" : `, niedrigster Wert ${low}`}`,
    value: (value) => `Wert ${value}`,
  },
  chat: {
    placeholder: "Nachricht schreiben",
    message: "Nachricht",
    send: "Senden",
    attach: "Dateien anhängen",
    removeAttachment: (fileName) => `${fileName} entfernen`,
    messages: "Nachrichten",
    jump: "Zur neuesten Nachricht",
    typing: "Schreibt",
    status: {
      sending: "Wird gesendet…",
      sent: "Gesendet",
      delivered: "Zugestellt",
      read: "Gelesen",
      failed: "Nicht gesendet",
    },
    retry: "Erneut versuchen",
    react: "Reagieren",
    showActions: "Aktionen anzeigen",
  },
  codeBlock: { copy: "Code kopieren", copied: "Kopiert", reload: "Neu laden" },
  conversationItem: {
    unread: (count) =>
      count === true
        ? "Ungelesen"
        : `${count} ungelesene ${count === 1 ? "Nachricht" : "Nachrichten"}`,
    typing: "schreibt…",
  },
  emojiPicker: {
    title: "Emoji",
    search: "Emojis suchen",
    empty: "Keine Ergebnisse",
    categories: {
      smileys: "Smileys und Personen",
      animals: "Tiere",
      food: "Essen",
      activities: "Aktivitäten",
      travel: "Reisen",
      objects: "Objekte",
      symbols: "Symbole",
      flags: "Flaggen",
    },
  },
  feedback: { hide: "Ausblenden", close: "Hinweis schließen" },
  form: { errors: "Bitte die markierten Felder prüfen" },
  infoTip: { label: "Weitere Informationen" },
  input: { showPassword: "Passwort anzeigen", hidePassword: "Passwort verbergen" },
  mascot: {
    idle: "Assistent",
    listening: "Assistent, hört zu",
    thinking: "Assistent, denkt nach",
    speaking: "Assistent, spricht",
    sleeping: "Assistent, schläft",
  },
  notificationBell: { label: "Benachrichtigungen", unread: (count) => `${count} ungelesen` },
  notificationPanel: {
    title: "Benachrichtigungen",
    markAllRead: "Alle als gelesen markieren",
    close: "Schließen",
    viewAll: "Alle anzeigen",
    retry: "Erneut versuchen",
    today: "Heute",
    yesterday: "Gestern",
    thisWeek: "Diese Woche",
    earlier: "Früher",
    empty: "Alles gelesen",
    archive: "Archivieren",
    restore: "Wiederherstellen",
    unread: "Ungelesen",
  },
  numberInput: { decrease: "Wert verringern", increase: "Wert erhöhen" },
  overlay: { close: "Schließen" },
  reactions: { add: "Reaktion hinzufügen", group: "Reaktionen" },
  searchInput: { placeholder: "Suchen", clear: "Suche leeren" },
  spinner: { loading: "Wird geladen" },
  tabBar: { more: "Mehr", unread: (count) => `${count} ungelesen` },
  tag: { remove: (tag) => (tag ? `${tag} entfernen` : "Entfernen") },
  workingIndicator: { label: "Arbeitet" },
};

export default de;
