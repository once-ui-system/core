import type { LocaleLabels } from "../labels/useLabels";

/**
 * Spanish words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/native";
 * import { es } from "@once-ui-system/native/locales/es";
 *
 * <LabelsProvider labels={es}>{children}</LabelsProvider>
 * ```
 */
export const es: LocaleLabels = {
  colorPicker: {
    area: "Saturación y brillo",
    hue: "Tono",
    alpha: "Opacidad",
    eyeDropper: "Tomar un color de la pantalla",
    format: "Formato",
    red: "Rojo",
    green: "Verde",
    blue: "Azul",
    swatches: "Muestras",
    brand: "Marca",
    accent: "Acento",
    neutral: "Neutro",
  },
  combobox: { loading: "Cargando…" },
  confirmButton: {
    confirm: "Pulsa de nuevo para confirmar",
    armed: "Pulsa de nuevo para confirmar.",
    holding: "Mantén pulsado…",
    hold: (label) => (label ? `Mantén pulsado: ${label}` : "Mantén pulsado para confirmar"),
  },
  datePicker: {
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
  },
  infiniteScroll: {
    loading: "Cargando",
    failed: "No se pudo cargar más",
    retry: "Reintentar",
  },
  otpInput: {
    group: "Código de un solo uso",
    digit: (position, length) => `Dígito ${position} de ${length}`,
  },
  pagination: {
    previous: "Página anterior",
    next: "Página siguiente",
    first: "Primera página",
    last: "Última página",
    perPage: "Por página",
    page: (page) => `Página ${page}`,
  },
  photoViewer: {
    dialog: "Visor de fotos",
    close: "Cerrar el visor de fotos",
    previous: "Foto anterior",
    next: "Foto siguiente",
    counter: (current, total) => `Foto ${current} de ${total}`,
    error: "No se pudo cargar esta foto",
    retry: "Reintentar",
    zoomIn: "Toca dos veces para ampliar",
    zoomOut: "Toca dos veces para reducir",
  },
  rowActions: {
    menu: (row) => (row ? `Más acciones para ${row}` : "Más acciones"),
    rename: "Cambiar nombre",
    field: (row) => (row ? `Cambiar el nombre de ${row}` : "Cambiar nombre"),
  },
  select: { noResults: "No hay resultados", search: "Buscar", clear: "Borrar" },
  sortable: {
    handle: (item) => (item ? `Reordenar ${item}` : "Reordenar"),
    lifted: ({ item, position, total }) => `${item} tomado, ${position} de ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} de ${total}${list ? ` en ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} soltado en ${position} de ${total}${list ? ` en ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Cancelado. ${item} vuelve a estar en ${position} de ${total}.`,
    moveBack: (direction) => (direction === "row" ? "Mover a la izquierda" : "Mover hacia arriba"),
    moveForward: (direction) => (direction === "row" ? "Mover a la derecha" : "Mover hacia abajo"),
  },
  tagInput: {
    remove: (tag) => `Quitar la etiqueta ${tag}`,
    removed: (tag) => `Etiqueta ${tag} quitada`,
  },
  themeSwitcher: { system: "Tema del sistema", dark: "Tema oscuro", light: "Tema claro" },
  workspaceSwitcher: {
    title: "Espacios de trabajo",
    current: "Actual",
    search: "Buscar",
    noMatch: "Sin coincidencias",
    empty: "Ninguno todavía",
    loading: "Cargando",
    pick: "Elige un espacio de trabajo",
    create: "Nuevo espacio de trabajo",
  },
  table: { search: "Buscar", noResults: "No hay resultados", sort: "Ordena por esta columna" },
  avatar: { name: (name) => (name ? `Foto de perfil de ${name}` : "Foto de perfil") },
  breadcrumbs: { more: (count) => `Mostrar ${count} más` },
  carousel: {
    previous: "Diapositiva anterior",
    next: "Diapositiva siguiente",
    slide: (position) => `Diapositiva ${position}`,
  },
  charts: {
    empty: "No hay datos para el periodo seleccionado",
    error: "Se produjo un error al obtener los datos",
    noData: "Todavía no hay datos",
    other: "Otros",
    gauge: "Indicador",
    trend: (from, to, high, low) =>
      `Evolución de ${from} a ${to}, máximo ${high}${low === undefined ? "" : `, mínimo ${low}`}`,
    value: (value) => `Valor ${value}`,
  },
  chat: {
    placeholder: "Escribe un mensaje",
    message: "Mensaje",
    send: "Enviar",
    attach: "Adjuntar archivos",
    removeAttachment: (fileName) => `Quitar ${fileName}`,
    messages: "Mensajes",
    jump: "Ir al más reciente",
    typing: "Escribiendo",
    status: {
      sending: "Enviando…",
      sent: "Enviado",
      delivered: "Entregado",
      read: "Leído",
      failed: "No enviado",
    },
    retry: "Reintentar",
    react: "Reaccionar",
    showActions: "Mostrar acciones",
  },
  codeBlock: { copy: "Copiar código", copied: "Copiado", reload: "Recargar" },
  conversationItem: {
    unread: (count) =>
      count === true ? "Sin leer" : `${count} ${count === 1 ? "mensaje" : "mensajes"} sin leer`,
    typing: "escribiendo…",
  },
  emojiPicker: {
    title: "Emoji",
    search: "Buscar emojis",
    empty: "No hay resultados",
    categories: {
      smileys: "Caras y personas",
      animals: "Animales",
      food: "Comida",
      activities: "Actividades",
      travel: "Viajes",
      objects: "Objetos",
      symbols: "Símbolos",
      flags: "Banderas",
    },
  },
  feedback: { hide: "Ocultar", close: "Cerrar el aviso" },
  form: { errors: "Revisa los campos marcados" },
  infoTip: { label: "Más información" },
  input: { showPassword: "Mostrar la contraseña", hidePassword: "Ocultar la contraseña" },
  mascot: {
    idle: "Asistente",
    listening: "Asistente, escuchando",
    thinking: "Asistente, pensando",
    speaking: "Asistente, hablando",
    sleeping: "Asistente, durmiendo",
  },
  notificationBell: { label: "Notificaciones", unread: (count) => `${count} sin leer` },
  notificationPanel: {
    title: "Notificaciones",
    markAllRead: "Marcar todo como leído",
    close: "Cerrar",
    viewAll: "Ver todo",
    retry: "Reintentar",
    today: "Hoy",
    yesterday: "Ayer",
    thisWeek: "Esta semana",
    earlier: "Anteriores",
    empty: "Estás al día",
    archive: "Archivar",
    restore: "Restaurar",
    unread: "Sin leer",
  },
  numberInput: { decrease: "Reducir el valor", increase: "Aumentar el valor" },
  overlay: { close: "Cerrar" },
  reactions: { add: "Añadir reacción", group: "Reacciones" },
  searchInput: { placeholder: "Buscar", clear: "Borrar la búsqueda" },
  spinner: { loading: "Cargando" },
  tabBar: { more: "Más", unread: (count) => `${count} sin leer` },
  tag: { remove: (tag) => (tag ? `Quitar ${tag}` : "Quitar") },
  workingIndicator: { label: "Trabajando" },
};

export default es;
