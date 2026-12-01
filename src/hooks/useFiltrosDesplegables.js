import { useId, useState } from 'react'

// Estado del panel de filtros que, en un contenedor angosto (menos de 640 px), se pliega detrás de un botón «Filtros». En ancho
// no cambia nada: los filtros se ven siempre. `idPanel` enlaza el botón con lo que controla (aria-controls).
export default function useFiltrosDesplegables() {
  const [abierto, setAbierto] = useState(false)
  const idPanel = useId()
  return { abierto, alternar: () => setAbierto((a) => !a), idPanel }
}

// Clases de un bloque de filtros: siempre visible desde 640 px; en angosto, solo con el panel abierto. Las clases van completas (no
// armadas por partes) para que Tailwind las encuentre.
const PLEGADO = { block: 'hidden @min-[640px]:block', grid: 'hidden @min-[640px]:grid' }
export const clasePanel = (abierto, mostrar = 'block') => (abierto ? mostrar : PLEGADO[mostrar])
