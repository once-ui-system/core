import type { LocaleLabels } from "../labels/useLabels";

/**
 * French words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/native";
 * import { fr } from "@once-ui-system/native/locales/fr";
 *
 * <LabelsProvider labels={fr}>{children}</LabelsProvider>
 * ```
 */
export const fr: LocaleLabels = {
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
    armed: "Appuyez à nouveau pour confirmer.",
    holding: "Maintenez enfoncé…",
    hold: (label) => (label ? `Maintenez enfoncé : ${label}` : "Maintenez enfoncé pour confirmer"),
  },
  datePicker: {
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
  },
  infiniteScroll: {
    loading: "Chargement",
    failed: "Impossible de charger la suite",
    retry: "Réessayer",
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
    page: (page) => `Page ${page}`,
  },
  photoViewer: {
    dialog: "Visionneuse de photos",
    close: "Fermer la visionneuse",
    previous: "Photo précédente",
    next: "Photo suivante",
    counter: (current, total) => `Photo ${current} sur ${total}`,
    error: "Impossible de charger cette photo",
    retry: "Réessayer",
    zoomIn: "Touchez deux fois pour agrandir",
    zoomOut: "Touchez deux fois pour réduire",
  },
  rowActions: {
    menu: (row) => (row ? `Plus d’actions pour ${row}` : "Plus d’actions"),
    rename: "Renommer",
    field: (row) => (row ? `Renommer ${row}` : "Renommer"),
  },
  select: { noResults: "Aucun résultat", search: "Rechercher", clear: "Effacer" },
  sortable: {
    handle: (item) => (item ? `Réordonner ${item}` : "Réordonner"),
    lifted: ({ item, position, total }) => `${item} saisi, ${position} sur ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} sur ${total}${list ? ` dans ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} déposé en ${position} sur ${total}${list ? ` dans ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Annulé. ${item} est revenu en ${position} sur ${total}.`,
    moveBack: (direction) =>
      direction === "row" ? "Déplacer vers la gauche" : "Déplacer vers le haut",
    moveForward: (direction) =>
      direction === "row" ? "Déplacer vers la droite" : "Déplacer vers le bas",
  },
  tagInput: {
    remove: (tag) => `Retirer l’étiquette ${tag}`,
    removed: (tag) => `Étiquette ${tag} retirée`,
  },
  themeSwitcher: { system: "Thème du système", dark: "Thème sombre", light: "Thème clair" },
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
  table: { search: "Rechercher", noResults: "Aucun résultat", sort: "Trie selon cette colonne" },
  avatar: { name: (name) => (name ? `Photo de profil de ${name}` : "Photo de profil") },
  breadcrumbs: { more: (count) => `Afficher ${count} de plus` },
  carousel: {
    previous: "Diapositive précédente",
    next: "Diapositive suivante",
    slide: (position) => `Diapositive ${position}`,
  },
  charts: {
    empty: "Aucune donnée pour la période sélectionnée",
    error: "Une erreur s’est produite lors du chargement des données",
    noData: "Pas encore de données",
    other: "Autres",
    gauge: "Jauge",
    trend: (from, to, high, low) =>
      `Évolution de ${from} à ${to}, maximum ${high}${low === undefined ? "" : `, minimum ${low}`}`,
    value: (value) => `Valeur ${value}`,
  },
  chat: {
    placeholder: "Écrire un message",
    message: "Message",
    send: "Envoyer",
    attach: "Joindre des fichiers",
    removeAttachment: (fileName) => `Retirer ${fileName}`,
    messages: "Messages",
    jump: "Aller au plus récent",
    typing: "En train d’écrire",
    status: {
      sending: "Envoi…",
      sent: "Envoyé",
      delivered: "Distribué",
      read: "Lu",
      failed: "Non envoyé",
    },
    retry: "Réessayer",
    react: "Réagir",
    showActions: "Afficher les actions",
  },
  codeBlock: { copy: "Copier le code", copied: "Copié", reload: "Recharger" },
  conversationItem: {
    unread: (count) =>
      count === true ? "Non lu" : `${count} ${count === 1 ? "message non lu" : "messages non lus"}`,
    typing: "écrit…",
  },
  emojiPicker: {
    title: "Emoji",
    search: "Rechercher des emojis",
    empty: "Aucun résultat",
    categories: {
      smileys: "Visages et personnes",
      animals: "Animaux",
      food: "Nourriture",
      activities: "Activités",
      travel: "Voyages",
      objects: "Objets",
      symbols: "Symboles",
      flags: "Drapeaux",
    },
  },
  feedback: { hide: "Masquer", close: "Fermer l’alerte" },
  form: { errors: "Vérifiez les champs signalés" },
  infoTip: { label: "Plus d’informations" },
  input: { showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe" },
  mascot: {
    idle: "Assistant",
    listening: "Assistant, écoute",
    thinking: "Assistant, réfléchit",
    speaking: "Assistant, parle",
    sleeping: "Assistant, dort",
  },
  notificationBell: {
    label: "Notifications",
    unread: (count) => (count === 1 ? "1 non lue" : `${count} non lues`),
  },
  notificationPanel: {
    title: "Notifications",
    markAllRead: "Tout marquer comme lu",
    close: "Fermer",
    viewAll: "Tout afficher",
    retry: "Réessayer",
    today: "Aujourd’hui",
    yesterday: "Hier",
    thisWeek: "Cette semaine",
    earlier: "Plus tôt",
    empty: "Vous êtes à jour",
    archive: "Archiver",
    restore: "Restaurer",
    unread: "Non lue",
  },
  numberInput: { decrease: "Diminuer la valeur", increase: "Augmenter la valeur" },
  overlay: { close: "Fermer" },
  reactions: { add: "Ajouter une réaction", group: "Réactions" },
  searchInput: { placeholder: "Rechercher", clear: "Effacer la recherche" },
  spinner: { loading: "Chargement" },
  tabBar: { more: "Plus", unread: (count) => (count === 1 ? "1 non lu" : `${count} non lus`) },
  tag: { remove: (tag) => (tag ? `Retirer ${tag}` : "Retirer") },
  workingIndicator: { label: "Travail en cours" },
};

export default fr;
