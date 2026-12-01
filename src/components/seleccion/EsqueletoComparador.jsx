import { CargaInicial, Hueco } from '../ui/Esqueleto'
import { CLASE_TARJETA_PLANA, CLASE_THEAD } from '../../lib/estilos'

// Esqueleto de la comparación de candidatos con las dos formas reales (ver ComparadorCandidatos): desde 960 px de contenedor, una tabla con los
// criterios en filas y un candidato por columna; por debajo, una tarjeta por candidato con los mismos criterios en lista. 'n' es la cantidad de
// candidatos elegidos (2 o 3) y 'criterios' una estimación de las filas.
export default function EsqueletoComparador({ n = 2, criterios = 6 }) {
  const plantilla = { gridTemplateColumns: `11rem repeat(${n}, minmax(0, 1fr))` }
  return (
    <CargaInicial texto="Cargando la comparación…">
      <div className={`${CLASE_TARJETA_PLANA} hidden overflow-hidden @min-[960px]:block`}>
        <div style={plantilla} className={`grid items-center gap-x-3 px-4 py-3 ${CLASE_THEAD}`}>
          <span>Criterio</span>
          {Array.from({ length: n }, (_, j) => (
            <Hueco key={j} className="h-3.5 w-3/4" />
          ))}
        </div>
        <div className="divide-y divide-sena-hundido dark:divide-sena-borde">
          {Array.from({ length: criterios }, (_, i) => (
            <div key={i} style={plantilla} className="grid items-start gap-x-3 px-4 py-3">
              <div className="flex flex-col gap-1.5">
                <Hueco className="h-3.5 w-24" />
                <Hueco className="h-2.5 w-32" />
              </div>
              {Array.from({ length: n }, (_, j) => (
                <Hueco key={j} className="h-4 w-2/3" />
              ))}
            </div>
          ))}
        </div>
      </div>

      <ul className="flex flex-col gap-3 @min-[960px]:hidden">
        {Array.from({ length: n }, (_, j) => (
          <li key={j} className={`${CLASE_TARJETA_PLANA} flex flex-col gap-3 p-4`}>
            <Hueco className="h-4 w-2/3" />
            <div className="flex flex-col gap-3">
              {Array.from({ length: criterios }, (_, i) => (
                <div key={i} className="flex flex-col gap-1.5">
                  <Hueco className="h-3 w-28" />
                  <Hueco className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </CargaInicial>
  )
}
