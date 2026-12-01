import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { CLASE_TARJETA } from '../../lib/estilos'

// Esqueleto de «Mis documentos» con la forma de cada postulación: la etiqueta de estado, el nombre de la convocatoria y «Postulada el …» a la izquierda,
// el botón «Gestionar documentos» a la derecha (debajo en pantallas estrechas) y, tras una línea, el resumen de estado y fecha.
export default function EsqueletoMisDocumentos({ n = 3 }) {
  return (
    <CargaInicial texto="Cargando tus postulaciones…">
      <div className="space-y-3">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className={`${CLASE_TARJETA} p-4`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-2">
                <Hueco className="h-5 w-24 rounded-full" />
                <Hueco className="h-4 w-2/3" />
                <Hueco className="h-3.5 w-44" />
              </div>
              <Hueco className="h-11 w-full rounded-lg sm:w-48" />
            </div>
            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-sena-borde">
              <Hueco className="h-3 w-64 max-w-full" />
            </div>
          </div>
        ))}
      </div>
    </CargaInicial>
  )
}
