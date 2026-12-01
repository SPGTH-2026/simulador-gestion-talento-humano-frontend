import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { ULTIMA_ETAPA } from '../../components/convocatorias/convocatoriaWizardUtils'
import { CLASE_TARJETA } from '../../lib/estilos'

// Esqueleto de «Editar convocatoria» con la forma del asistente real (ConvocatoriaWizard): en escritorio los pasos en una columna de 17 rem a
// la izquierda (una lista de los 6 pasos) y a la derecha la tarjeta del paso (título, «Paso 1 de 6 · …» y los campos en dos columnas, el primero
// a todo el ancho) seguida de la barra Anterior · Guardar · Siguiente; en móvil los pasos son una sola línea con barra de avance y los botones
// ocupan dos columnas. El encabezado (Volver, título) es real y lo pone la pantalla.
// Paso 1 («Información general»): «Datos del cargo» (nombre a todo el ancho; cargo, área y vacantes) y «Condiciones laborales» (cuatro selectores
// y el rango salarial a todo el ancho).
const GRUPOS = [
  ['md:col-span-2', '', '', ''],
  ['', '', '', '', 'md:col-span-2'],
]

export default function EsqueletoEditarConvocatoria() {
  return (
    <CargaInicial texto="Cargando convocatoria…">
      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <aside>
          <div className={`${CLASE_TARJETA} p-2`}>
            <div className="flex items-center justify-between gap-3 px-2 py-1 lg:hidden">
              <div className="min-w-0 flex-1">
                <Hueco className="h-4 w-2/3" />
                <Hueco className="mt-2 h-1.5 w-full rounded-full" />
              </div>
              <Hueco className="h-11 w-24 shrink-0 rounded-lg" />
            </div>
            <div className="hidden flex-col gap-0.5 lg:flex">
              {Array.from({ length: ULTIMA_ETAPA }, (_, i) => (
                <div key={i} className="flex min-h-11 items-center gap-3 px-3">
                  <Hueco className="size-6 shrink-0 rounded-full" />
                  <Hueco className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className={`${CLASE_TARJETA} p-4 sm:p-6`}>
            <div className="mb-6 flex flex-col gap-2">
              <Hueco className="h-6 w-1/3" />
              <Hueco className="h-4 w-3/5" />
            </div>
            <div className="flex flex-col gap-6">
              {GRUPOS.map((campos, g) => (
                <div key={g} className="flex flex-col gap-4">
                  <Hueco className="h-4 w-28" />
                  <div className="grid gap-4 md:grid-cols-2">
                    {campos.map((clase, i) => (
                      <div key={i} className={`flex flex-col gap-2 ${clase}`.trim()}>
                        <Hueco className="h-3 w-1/4" />
                        <Hueco className="h-11 w-full rounded-lg" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Hueco className="h-11 rounded-lg sm:w-32" />
            <Hueco className="col-span-2 h-11 rounded-lg sm:col-span-1 sm:w-40" />
            <Hueco className="h-11 rounded-lg sm:w-32" />
          </div>
        </div>
      </div>
    </CargaInicial>
  )
}
