import type { LocaleLabels } from "../internal/localeLabels.js";

const state = {
  normal: "Normal",
  warning: "Aviso",
  alarm: "Alarma",
  off: "Apagado",
} as const;

/**
 * Spanish words for every component that writes its own.
 *
 * ```tsx
 * import { LabelsProvider } from "@once-ui-system/core";
 * import { es } from "@once-ui-system/core/locales/es";
 *
 * <LabelsProvider labels={es}>{children}</LabelsProvider>
 * ```
 */
export const es: LocaleLabels = {
  alarms: {
    priority: { critical: "Crítica", high: "Alta", medium: "Media", low: "Baja" },
    state: {
      unacknowledged: "Nueva",
      acknowledged: "Activa",
      returned: "Resuelta, sin reconocer",
      normal: "Normal",
      shelved: "Aplazada",
    },
    acknowledge: "Reconocer",
    acknowledgeAll: "Reconocer todas",
    announce: (alarm, priority) => `Alarma ${priority.toLowerCase()}: ${alarm.label}`,
    empty: "Sin alarmas",
    counts: (active, unacknowledged) =>
      `${active} activa${active === 1 ? "" : "s"}${
        unacknowledged ? `, ${unacknowledged} sin reconocer` : ""
      }`,
  },
  calendar: {
    today: "Hoy",
    previous: "Anterior",
    next: "Siguiente",
    month: "Mes",
    week: "Semana",
    day: "Día",
    allDay: "Todo el día",
    more: (count) => `${count} más`,
    view: "Vista",
  },
  canvas: {
    canvas: "Lienzo",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    resetZoom: "Zoom al 100 %",
    fit: "Ajustar a la vista",
  },
  colorInput: {
    remove: "Quitar",
    adjustOpacity: "Ajustar opacidad",
    opacity: "Opacidad",
  },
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
    armed: "Pulsa de nuevo para confirmar, o Escape para cancelar.",
    holding: "Mantén pulsado…",
  },
  datePicker: {
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    month: (month) => `Mes: ${month}, cambiar mes`,
    year: (year) => `Año: ${year}, cambiar año`,
    backToCalendar: "Volver al calendario",
    apply: "Aplicar",
    hours: "Horas",
    minutes: "Minutos",
  },
  kbar: {
    dialog: "Paleta de comandos",
    results: "Resultados",
    noResults: "No hay resultados",
    navigate: "Navegar",
    goTo: "Abrir",
    all: "Todo",
    tabs: "Secciones",
    preview: "Vista previa",
  },
  map: {
    map: "Mapa",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    unavailable: "El mapa no se pudo cargar en este navegador.",
  },
  mediaLibrary: {
    allMedia: "Todos los archivos",
    folders: "Carpetas",
    newFolder: "Nueva carpeta",
    search: "Buscar",
    upload: "Subir",
    dropToUpload: "Suelta los archivos para subirlos",
    uploading: "Subiendo",
    emptyTitle: "Aún no hay nada",
    emptyDescription: "Sube imágenes y vídeos, o suéltalos o pégalos aquí.",
    noResultsTitle: "Sin coincidencias",
    noResultsDescription: "Prueba con otro nombre o busca en otra carpeta.",
    loadFailed: "No se pudo cargar la biblioteca.",
    retry: "Reintentar",
    actions: "Acciones",
    rename: "Cambiar nombre",
    moveTo: "Mover a",
    topLevel: "Nivel superior",
    delete: "Eliminar",
    cancel: "Cancelar",
    save: "Guardar",
    create: "Crear",
    name: "Nombre",
    folderName: "Nombre de la carpeta",
    renameFolder: "Cambiar nombre de la carpeta",
    deleteFolder: "Eliminar carpeta",
    deleteFolderDescription: (name) => `Se eliminarán «${name}» y las carpetas que contiene.`,
    deleteTitle: (count) =>
      count === 1 ? "¿Eliminar este archivo?" : `¿Eliminar ${count} archivos?`,
    deleteDescription: (count) =>
      count === 1
        ? "Se quitará de la biblioteca. Las páginas que lo usan pueden dejar de funcionar."
        : "Se quitarán de la biblioteca. Las páginas que los usan pueden dejar de funcionar.",
    selected: (count) => `${count} seleccionado${count === 1 ? "" : "s"}`,
    clearSelection: "Quitar selección",
    select: (name) => `Seleccionar ${name}`,
    uploadFailed: (name) => `No se pudo subir ${name}.`,
    notAccepted: (name) => `${name} no es un archivo que admita esta biblioteca.`,
    actionFailed: "No ha funcionado. No se ha cambiado nada.",
  },
  mediaPicker: {
    title: "Elegir archivos",
    cancel: "Cancelar",
    choose: "Elegir",
    chooseCount: (count) => `Elegir ${count}`,
    hint: "Haz doble clic en un archivo para elegirlo al instante.",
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
  },
  photoViewer: {
    dialog: "Visor de fotos",
    close: "Cerrar el visor de fotos",
    previous: "Foto anterior",
    next: "Foto siguiente",
    counter: (current, total) => `Foto ${current} de ${total}`,
    error: "No se pudo cargar esta foto",
    retry: "Reintentar",
  },
  quoteShare: {
    toolbar: "Compartir la cita",
    copy: "Copiar la cita",
    share: "Compartir la cita",
    copied: "Cita copiada",
    copyFailed: "No se pudo copiar la cita",
    hint: "Pulsa Tab para compartir el texto seleccionado",
  },
  richTextEditor: {
    toolbar: "Formato",
    bold: "Negrita",
    italic: "Cursiva",
    underline: "Subrayado",
    strike: "Tachado",
    code: "Código",
    heading: "Encabezado",
    bulletList: "Lista con viñetas",
    orderedList: "Lista numerada",
    link: "Enlace",
    unlink: "Quitar enlace",
    undo: "Deshacer",
    redo: "Rehacer",
    linkUrl: "Dirección del enlace",
    apply: "Aplicar",
  },
  infiniteScroll: {
    loading: "Cargando",
    failed: "No se pudo cargar más",
    retry: "Reintentar",
  },
  rowActions: {
    menu: (row) => (row ? `Más acciones para ${row}` : "Más acciones"),
    rename: "Cambiar nombre",
    field: (row) => (row ? `Cambiar el nombre de ${row}` : "Cambiar nombre"),
  },
  scene: {
    scene: "Vista 3D",
    unavailable: "La vista 3D no se pudo cargar en este navegador.",
  },
  schematic: {
    state,
    open: "Abierta",
    closed: "Cerrada",
    stopped: "Detenida",
    flow: (from, to, link) =>
      `${link.label ? `${link.label}: ` : ""}de ${from} a ${to}${link.flow ? "" : ", sin flujo"}${
        link.state && link.state !== "normal" ? `, ${state[link.state].toLowerCase()}` : ""
      }`,
    flowsHeading: "Flujos",
  },
  scroller: { previous: "Desplazar hacia atrás", next: "Desplazar hacia delante" },
  select: { search: "Buscar", clear: "Borrar" },
  sidebar: { resize: "Cambiar el tamaño de la barra lateral", menu: "Menú" },
  sidebarTrigger: {
    collapse: "Contraer la barra lateral",
    expand: "Expandir la barra lateral",
    menu: "Abrir menú",
  },
  sortable: {
    instructions:
      "Pulsa Espacio para tomarlo. Muévelo con las flechas, Espacio para soltarlo y Escape para cancelar.",
    handle: (item) => (item ? `Reordenar ${item}` : "Reordenar"),
    lifted: ({ item, position, total }) => `${item} tomado, ${position} de ${total}.`,
    moved: ({ item, position, total, list }) =>
      `${item}, ${position} de ${total}${list ? ` en ${list}` : ""}.`,
    dropped: ({ item, position, total, list }) =>
      `${item} soltado en ${position} de ${total}${list ? ` en ${list}` : ""}.`,
    cancelled: ({ item, position, total }) =>
      `Cancelado. ${item} vuelve a estar en ${position} de ${total}.`,
  },
  soundSettings: { sounds: "Sonidos", volume: "Volumen" },
  table: {
    selectAll: "Seleccionar todas las filas",
    selectRow: "Seleccionar fila",
    pagination: "Paginación",
    perPage: "Filas por página",
    search: "Buscar",
    actions: "Acciones",
    filterAll: "Todos",
    columns: "Columnas",
    noResults: "No hay resultados",
    noResultsHint: "Prueba con otra búsqueda u otro filtro",
    clearFilters: "Borrar filtros",
    results: (count) => (count === 1 ? "1 resultado" : `${count} resultados`),
    edit: "Editar",
    sortBy: "Ordenar por",
    sortNone: "Orden predeterminado",
    ascending: "ascendente",
    descending: "descendente",
  },
  tagInput: {
    remove: (tag) => `Quitar la etiqueta ${tag}`,
    removed: (tag) => `Etiqueta ${tag} quitada`,
  },
  themeSwitcher: { system: "Tema del sistema", dark: "Tema oscuro", light: "Tema claro" },
  transformHandles: {
    resize: "Cambiar tamaño desde {handle}",
    rotate: "Girar",
    handles: {
      n: "el borde superior",
      ne: "la esquina superior derecha",
      e: "el borde derecho",
      se: "la esquina inferior derecha",
      s: "el borde inferior",
      sw: "la esquina inferior izquierda",
      w: "el borde izquierdo",
      nw: "la esquina superior izquierda",
    },
  },
  workspacePanel: {
    tabs: "Elementos abiertos",
    close: (title) => `Cerrar ${title}`,
    mode: "Vista",
    preview: "Vista previa",
    edit: "Editar",
    expand: "Expandir",
    collapse: "Mostrar la conversación",
    openEditor: "Editor completo",
  },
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
};

export default es;
