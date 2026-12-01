import { CargaInicial, EsqueletoTabla, Hueco } from '../ui/Esqueleto'

// Esqueleto de la pestaña «Finalistas» con la forma de PanelFinalistas: el título de la lista con su etiqueta de vigencia, la línea «Confirmada por …»
// y la tabla de finalistas (Aspirante y «Puesto · resultado» a la derecha). No se dibujan el aviso de revisión, la justificación ni la columna de
// revisión: solo existen en algunos casos y aún no se sabe cuáles.
export default function EsqueletoFinalistas() {
  return (
    <CargaInicial texto="Cargando finalistas…">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Hueco className="h-5 w-56" />
          <Hueco className="h-5 w-20 rounded-full" />
        </div>
        <Hueco className="h-3.5 w-3/4" />
        <EsqueletoTabla
          filas={4}
          encabezados={[{ texto: 'Aspirante' }, { texto: 'Puesto · resultado', clase: 'text-right' }]}
          plantilla="grid-cols-[minmax(0,1fr)_9rem]"
        />
      </div>
    </CargaInicial>
  )
}
