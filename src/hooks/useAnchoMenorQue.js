import { useEffect, useRef, useState } from 'react'

// Dice si el ancho de una región es menor que `limite` (px) y se mantiene al día si cambia (ventana, menú lateral, zoom). Pone `ref`
// en la región. Sin ResizeObserver (pruebas, navegadores antiguos) devuelve false: se dibuja la versión ancha.
export default function useAnchoMenorQue(limite) {
  const ref = useRef(null)
  const [angosto, setAngosto] = useState(false)

  useEffect(() => {
    const region = ref.current
    if (!region || typeof ResizeObserver === 'undefined') return undefined
    const medir = () => setAngosto(region.clientWidth > 0 && region.clientWidth < limite)
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(region)
    return () => observador.disconnect()
  }, [limite])

  return { ref, angosto }
}
