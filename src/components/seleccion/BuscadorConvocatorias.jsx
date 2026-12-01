import { useEffect, useRef, useState } from 'react'
import Campo from '../ui/Campo'
import CampoBusqueda from '../ui/CampoBusqueda'

// Buscador por nombre de la lista de convocatorias de Selección (Preselección, Ranking y Decidir). Mientras se escribe solo cambia el texto del
// campo; el término se entrega a la lista tras una breve pausa (ESPERA_MS), para no pedir una página por cada letra. Un término de solo espacios
// equivale a vacío. El servidor busca por nombre, cargo y, a quien ve el código, por código, sin distinguir mayúsculas.
const ESPERA_MS = 350

export default function BuscadorConvocatorias({ onBuscar, className = '' }) {
  const [texto, setTexto] = useState('')
  const entregado = useRef('')

  useEffect(() => {
    const temporizador = setTimeout(() => {
      const termino = texto.trim()
      if (termino === entregado.current) return
      entregado.current = termino
      onBuscar(termino)
    }, ESPERA_MS)
    return () => clearTimeout(temporizador)
  }, [texto, onBuscar])

  return (
    <Campo etiqueta="Buscar convocatoria" className={className}>
      {({ id, describedby }) => (
        <CampoBusqueda
          id={id}
          placeholder="Nombre, cargo o código…"
          value={texto}
          maxLength={100}
          onChange={(e) => setTexto(e.target.value)}
          aria-describedby={describedby}
        />
      )}
    </Campo>
  )
}
