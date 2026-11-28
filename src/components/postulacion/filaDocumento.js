// Distribución común de una fila de documento (requeridos y adicionales), igual sin importar lo largo del nombre:
// - En móvil: nombre, obligatoriedad y estado arriba; las acciones debajo, a ancho completo (se reparten la fila si hay varias).
// - Desde 640 px: las acciones a la derecha, alineadas arriba y sin encogerse; el nombre se ajusta en su columna.
export const CLASE_FILA_DOCUMENTO = 'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'
export const CLASE_ACCIONES_DOCUMENTO =
  'grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center sm:justify-end'
