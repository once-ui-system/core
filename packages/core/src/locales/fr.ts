import type { LocaleLabels } from "../internal/localeLabels.js";

const state = {
  normal: "Normal",
  warning: "Avertissement",
  alarm: "Alarme",
  off: "Arrêt",
} as const;

/**
 * French words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/core";
 * import { fr } from "@once-ui-system/core/locales/fr";
 *
 * <LabelsProvider labels={fr}>{children}</LabelsProvider>
 * ```
 */
export const fr: LocaleLabels = {
  alarms: {
    priority: { critical: "Critique", high: "Haute", medium: "Moyenne", low: "Basse" },
    state: {
      unacknowledged: "Nouvelle",
      acknowledged: "En cours",
      returned: "Disparue, non acquittée",
      normal: "Normale",
      shelved: "Mise de côté",
    },
    acknowledge: "Acquitter",
    acknowledgeAll: "Tout acquitter",
    announce: (alarm, priority) => `Alarme ${priority.toLowerCase()} : ${alarm.label}`,
    empty: "Aucune alarme",
    counts: (active, unacknowledged) =>
      `${active} active${active > 1 ? "s" : ""}${
        unacknowledged ? `, ${unacknowledged} non acquittée${unacknowledged > 1 ? "s" : ""}` : ""
      }`,
  },
  calendar: {
    today: "Aujourd’hui",
    previous: "Précédent",
    next: "Suivant",
    month: "Mois",
    week: "Semaine",
    day: "Jour",
    allDay: "Toute la journée",
    more: (count) => `${count} de plus`,
    view: "Vue",
  },
  canvas: {
    canvas: "Canevas",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    resetZoom: "Zoom à 100 %",
    fit: "Ajuster à la vue",
  },
  colorInput: {
    remove: "Supprimer",
    adjustOpacity: "Régler l’opacité",
    opacity: "Opacité",
  },
  colorPicker: {
    area: "Saturation et luminosité",
    hue: "Teinte",
    alpha: "Opacité",
    eyeDropper: "Prélever une couleur à l’écran",
    format: "Format",
    red: "Rouge",
    green: "Vert",
    blue: "Bleu",
    swatches: "Nuancier",
    brand: "Marque",
    accent: "Accent",
    neutral: "Neutre",
  },
  combobox: { loading: "Chargement…" },
  confirmButton: {
    confirm: "Appuyez à nouveau pour confirmer",
    armed: "Appuyez à nouveau pour confirmer, ou sur Échap pour annuler.",
    holding: "Maintenez enfoncé…",
  },
  datePicker: {
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    month: (month) => `Mois : ${month}, changer de mois`,
    year: (year) => `Année : ${year}, changer d’année`,
    backToCalendar: "Retour au calendrier",
    apply: "Appliquer",
    hours: "Heures",
    minutes: "Minutes",
  },
  kbar: {
    dialog: "Palette de commandes",
    results: "Résultats",
    noResults: "Aucun résultat",
    navigate: "Naviguer",
    goTo: "Ouvrir",
    all: "Tout",
    tabs: "Sections",
    preview: "Aperçu",
  },
  map: {
    map: "Carte",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    unavailable: "La carte n’a pas pu se charger dans ce navigateur.",
  },
  mediaLibrary: {
    allMedia: "Tous les médias",
    folders: "Dossiers",
    newFolder: "Nouveau dossier",
    search: "Rechercher",
    upload: "Importer",
    dropToUpload: "Déposez les fichiers pour les importer",
    uploading: "Importation",
    emptyTitle: "Rien pour l’instant",
    emptyDescription: "Importez des images et des vidéos, ou déposez-les ou collez-les ici.",
    noResultsTitle: "Aucun résultat",
    noResultsDescription: "Essayez un autre nom, ou regardez dans un autre dossier.",
    loadFailed: "La médiathèque n’a pas pu être chargée.",
    retry: "Réessayer",
    actions: "Actions",
    rename: "Renommer",
    moveTo: "Déplacer vers",
    topLevel: "Racine",
    delete: "Supprimer",
    cancel: "Annuler",
    save: "Enregistrer",
    create: "Créer",
    name: "Nom",
    folderName: "Nom du dossier",
    renameFolder: "Renommer le dossier",
    deleteFolder: "Supprimer le dossier",
    deleteFolderDescription: (name) =>
      `« ${name} » et les dossiers qu’il contient seront supprimés.`,
    deleteTitle: (count) =>
      count === 1 ? "Supprimer ce fichier ?" : `Supprimer ${count} fichiers ?`,
    deleteDescription: (count) =>
      count === 1
        ? "Il sera retiré de la médiathèque. Les pages qui l’utilisent risquent de ne plus fonctionner."
        : "Ils seront retirés de la médiathèque. Les pages qui les utilisent risquent de ne plus fonctionner.",
    selected: (count) => `${count} sélectionné${count > 1 ? "s" : ""}`,
    clearSelection: "Effacer la sélection",
    select: (name) => `Sélectionner ${name}`,
    uploadFailed: (name) => `${name} n’a pas pu être importé.`,
    notAccepted: (name) => `${name} n’est pas un fichier accepté par cette médiathèque.`,
    actionFailed: "Cela n’a pas fonctionné. Rien n’a été modifié.",
  },
  mediaPicker: {
    title: "Choisir un média",
    cancel: "Annuler",
    choose: "Choisir",
    chooseCount: (count) => `Choisir ${count}`,
    hint: "Double-cliquez sur un fichier pour le choisir directement.",
  },
  otpInput: {
    group: "Code à usage unique",
    digit: (position, length) => `Chiffre ${position} sur ${length}`,
  },
  pagination: {
    previous: "Page précédente",
    next: "Page suivante",
    first: "Première page",
    last: "Dernière page",
    perPage: "Par page",
  },
  photoViewer: {
    dialog: "Visionneuse de photos",
    close: "Fermer la visionneuse",
    previous: "Photo précédente",
    next: "Photo suivante",
    counter: (current, total) => `Photo ${current} sur ${total}`,
    error: "Impossible de charger cette photo",
    retry: "Réessayer",
  },
  quoteShare: {
    toolbar: "Partager la citation",
    copy: "Copier la citation",
    share: "Partager la citation",
    copied: "Citation copiée",
    copyFailed: "Impossible de copier la citation",
    hint: "Appuyez sur Tab pour partager le texte sélectionné",
  },
  richTextEditor: {
    toolbar: "Mise en forme",
    bold: "Gras",
    italic: "Italique",
    underline: "Souligné",
    strike: "Barré",
    code: "Code",
    heading: "Titre",
    bulletList: "Liste à puces",
    orderedList: "Liste numérotée",
    link: "Lien",
    unlink: "Supprimer le lien",
    undo: "Annuler",
    redo: "Rétablir",
    linkUrl: "Adresse du lien",
    apply: "Appliquer",
  },
  infiniteScroll: {
    loading: "Chargement",
    failed: "Impossible de charger la suite",
    retry: "Réessayer",
  },
  rowActions: {
    menu: (row) => (row ? `Plus d’actions pour ${row}` : "Plus d’actions"),
    rename: "Renommer",
    field: (row) => (row ? `Renommer ${row}` : "Renommer"),
  },
  scene: {
    scene: "Vue 3D",
    unavailable: "La vue 3D n’a pas pu se charger dans ce navigateur.",
  },
  schematic: {
    state,
    open: "Ouvert",
    closed: "Fermé",
    stopped: "Arrêté",
    flow: (from, to, link) =>
      `${link.label ? `${link.label} : ` : ""}${from} vers ${to}${link.flow ? "" : ", sans débit"}${
        link.state && link.state !== "normal" ? `, ${state[link.state].toLowerCase()}` : ""
      }`,
    flowsHeading: "Flux",
  },
  scroller: { previous: "Défiler vers l’arrière", next: "Défiler vers l’avant" },
  select: { search: "Rechercher", clear: "Effacer" },
  sidebar: { resize: "Redimensionner la barre latérale", menu: "Menu" },
  sidebarTrigger: {
    collapse: "Replier la barre latérale",
    expand: "Déplier la barre latérale",
    menu: "Ouvrir le menu",
  },
  sortable: {
    instructions:
      "Appuyez sur Espace pour saisir. Déplacez avec les flèches, Espace pour déposer, Échap pour annuler.",
    handle: (item) => (item ? `Réordonner ${item}` : "Réordonner"),
    lifted: ({ item, position, total }) => `${item} saisi, ${position} sur ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} sur ${total}${list ? ` dans ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} déposé en ${position} sur ${total}${list ? ` dans ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Annulé. ${item} est revenu en ${position} sur ${total}.`,
  },
  soundSettings: { sounds: "Sons", volume: "Volume" },
  table: {
    selectAll: "Sélectionner toutes les lignes",
    selectRow: "Sélectionner la ligne",
    pagination: "Pagination",
    perPage: "Lignes par page",
    search: "Rechercher",
    actions: "Actions",
    filterAll: "Tous",
    columns: "Colonnes",
    noResults: "Aucun résultat",
    noResultsHint: "Essayez une autre recherche ou un autre filtre",
    clearFilters: "Effacer les filtres",
    results: (count) => (count === 1 ? "1 résultat" : `${count} résultats`),
    edit: "Modifier",
    sortBy: "Trier par",
    sortNone: "Ordre par défaut",
    ascending: "croissant",
    descending: "décroissant",
  },
  tagInput: {
    remove: (tag) => `Retirer l’étiquette ${tag}`,
    removed: (tag) => `Étiquette ${tag} retirée`,
  },
  themeSwitcher: { system: "Thème du système", dark: "Thème sombre", light: "Thème clair" },
  transformHandles: {
    resize: "Redimensionner depuis {handle}",
    rotate: "Faire pivoter",
    handles: {
      n: "le bord supérieur",
      ne: "le coin supérieur droit",
      e: "le bord droit",
      se: "le coin inférieur droit",
      s: "le bord inférieur",
      sw: "le coin inférieur gauche",
      w: "le bord gauche",
      nw: "le coin supérieur gauche",
    },
  },
  workspacePanel: {
    tabs: "Éléments ouverts",
    close: (title) => `Fermer ${title}`,
    mode: "Vue",
    preview: "Aperçu",
    edit: "Modifier",
    expand: "Agrandir",
    collapse: "Afficher la conversation",
    openEditor: "Éditeur complet",
  },
  workspaceSwitcher: {
    title: "Espaces de travail",
    current: "Actuel",
    search: "Rechercher",
    noMatch: "Aucun résultat",
    empty: "Aucun pour l’instant",
    loading: "Chargement",
    pick: "Choisir un espace de travail",
    create: "Nouvel espace de travail",
  },
};

export default fr;
