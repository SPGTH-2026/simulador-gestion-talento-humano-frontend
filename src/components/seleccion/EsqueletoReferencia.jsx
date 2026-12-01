import { CargaInicial, Hueco } from '../ui/Esqueleto'

// Esqueleto de la pestaña «Referencia» del detalle de un candidato, con la forma de PanelReferencia: la etiqueta del estado documental con
// «Cumplimiento mostrado», «Evaluaciones finalizadas» con una tarjeta por evaluación (opción, evaluador y resultado, y «Actualizada …»), la
// justificación y el botón de designar. No se dibuja la caja «Referencia actual»: solo existe si ya se designó una.
export default function EsqueletoReferencia({ evaluaciones = 2 }) {
  return (
    <CargaInicial texto="Cargando evaluaciones…">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Hueco className="h-5 w-36 rounded-full" />
          <Hueco className="h-3.5 w-48" />
        </div>
        <div className="flex flex-col gap-2">
          <Hueco className="mb-1 h-4 w-56" />
          {Array.from({ length: evaluaciones }, (_, i) => (
            <div key={i} className="flex min-h-11 items-start gap-3 rounded-xl border border-sena-linea/80 p-3 dark:border-sena-borde/60">
              <Hueco className="mt-1 size-4 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Hueco className="h-3.5 w-32" />
                  <Hueco className="h-3.5 w-10" />
                  <Hueco className="h-5 w-24 rounded-full" />
                </div>
                <Hueco className="h-3 w-40" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <Hueco className="h-3.5 w-52" />
          <Hueco className="h-20 w-full rounded-lg" />
          <Hueco className="h-3 w-3/4" />
        </div>
        <Hueco className="h-11 w-44 rounded-lg" />
      </div>
    </CargaInicial>
  )
}
