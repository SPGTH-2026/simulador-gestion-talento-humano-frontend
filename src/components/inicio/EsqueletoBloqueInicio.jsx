import { CargaInicial, Hueco } from '../ui/Esqueleto'
import { CLASE_LISTA } from '../../lib/estilos'

// Esqueleto de un bloque de Inicio con la forma de sus filas: a la izquierda el título de la convocatoria, una línea secundaria (etiquetas o
// «cargo · área») y una línea de detalle; a la derecha, la acción de la fila («Continuar postulación», «Ver documentos»…), que en pantallas estrechas
// pasa debajo. Las filas van separadas por la misma línea que las reales (CLASE_LISTA).
export default function EsqueletoBloqueInicio({ texto, filas = 3 }) {
  return (
    <CargaInicial texto={texto}>
      <ul className={CLASE_LISTA}>
        {Array.from({ length: filas }, (_, i) => (
          <li key={i} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Hueco className="h-4 w-3/5" />
              <Hueco className="h-5 w-24 rounded-full" />
              <Hueco className="h-3.5 w-2/5" />
            </div>
            <Hueco className="h-11 w-full shrink-0 rounded-lg sm:w-40" />
          </li>
        ))}
      </ul>
    </CargaInicial>
  )
}
