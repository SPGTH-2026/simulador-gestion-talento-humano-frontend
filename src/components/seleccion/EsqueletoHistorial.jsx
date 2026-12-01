import { CargaInicial, Hueco } from '../ui/Esqueleto'
import { CLASE_LISTA, CLASE_TARJETA_PLANA } from '../../lib/estilos'

// Esqueleto del historial de decisiones de un candidato, con la forma de las filas reales: dentro de una tarjeta plana separadas por líneas, cada una con
// el cambio de resultado («Primera decisión: …»), el motivo entre comillas y la línea pequeña de quién y cuándo.
export default function EsqueletoHistorial({ filas = 3 }) {
  return (
    <CargaInicial texto="Cargando historial…">
      <ul className={`${CLASE_TARJETA_PLANA} ${CLASE_LISTA}`}>
        {Array.from({ length: filas }, (_, i) => (
          <li key={i} className="flex flex-col gap-2 px-4 py-3">
            <Hueco className="h-3.5 w-48" />
            <Hueco className="h-3.5 w-3/4" />
            <Hueco className="h-3 w-1/2" />
          </li>
        ))}
      </ul>
    </CargaInicial>
  )
}
