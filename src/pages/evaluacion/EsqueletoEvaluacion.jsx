import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { CLASE_TARJETA } from '../../lib/estilos'

// Esqueleto de «Evaluación individual»: reserva la forma de lo que llega (encabezado del aspirante, requisitos con sus acciones,
// observaciones, botones y, a la derecha desde xl, el resumen de cumplimiento). Mismas rejillas y tarjetas que EvaluacionEvaluar.
// Solo dibuja lo que siempre existe: los avisos, los datos del aspirante y las habilidades dependen de cada caso y no se inventan.
function FilaRequisito() {
  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1 space-y-2">
        <Hueco className="h-3.5 w-1/2" />
        <Hueco className="h-2.5 w-1/3" />
      </div>
      <div className="flex shrink-0 gap-2">
        <Hueco className="h-11 w-24 rounded-lg" />
        <Hueco className="h-11 w-28 rounded-lg" />
      </div>
    </li>
  )
}

export default function EsqueletoEvaluacion({ texto }) {
  return (
    <CargaInicial texto={texto}>
      <div className="flex flex-col gap-4">
        <div className={`${CLASE_TARJETA} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
          <div className="flex min-w-0 items-center gap-4">
            <Hueco className="size-14 shrink-0 rounded-full" />
            <div className="w-full max-w-xs space-y-2">
              <Hueco className="h-2.5 w-1/3" />
              <Hueco className="h-5 w-3/4" />
              <Hueco className="h-3 w-1/2" />
              <Hueco className="h-3 w-2/3" />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Hueco className="h-6 w-28 rounded-full" />
            <Hueco className="h-2.5 w-32" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
          <div className={`${CLASE_TARJETA} flex flex-col gap-3 p-4 xl:col-start-2 xl:row-start-1`}>
            <div className="flex items-baseline justify-between gap-3">
              <Hueco className="h-3.5 w-1/2" />
              <Hueco className="h-6 w-14" />
            </div>
            <Hueco className="h-2 w-full rounded-full" />
            <Hueco className="h-3 w-4/5" />
            <Hueco className="h-3 w-3/5" />
          </div>

          <div className={`${CLASE_TARJETA} flex flex-col gap-5 p-4 sm:p-5 xl:col-start-1 xl:row-start-1`}>
            <div className="space-y-2">
              <Hueco className="h-5 w-1/3" />
              <Hueco className="h-3 w-full" />
              <Hueco className="h-3 w-3/4" />
            </div>
            <ul className="divide-y divide-sena-linea/70 dark:divide-sena-borde/50">
              {[0, 1, 2, 3].map((i) => (
                <FilaRequisito key={i} />
              ))}
            </ul>
            <div className="space-y-2">
              <Hueco className="h-3 w-24" />
              <Hueco className="h-24 w-full rounded-lg" />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <Hueco className="h-11 w-full rounded-lg sm:w-36" />
              <Hueco className="h-11 w-full rounded-lg sm:w-44" />
              <Hueco className="h-11 w-full rounded-lg sm:w-56" />
            </div>
          </div>
        </div>
      </div>
    </CargaInicial>
  )
}
