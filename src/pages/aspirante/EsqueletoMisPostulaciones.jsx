import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { CLASE_TARJETA, CLASE_TARJETA_PLANA, CLASE_THEAD } from '../../lib/estilos'

// Esqueleto de «Mis postulaciones» con la forma del listado real. Desde md es la tabla de 5 columnas (Convocatoria, Postulación, Estado, Estado de la
// convocatoria y Acciones, con los dos botones de ancho fijo a la derecha); por debajo, una tarjeta por postulación: título y «cargo · área», los tres
// datos (Postulación, Estado y Estado de la convocatoria), la línea de separación y las acciones. El aviso «Cargando postulaciones…» lo da la región.
const COLUMNAS = 'grid-cols-[minmax(0,2fr)_9rem_8rem_9rem_19rem]'
const ENCABEZADOS = [
  ['Convocatoria', ''],
  ['Postulación', 'text-center'],
  ['Estado', 'text-center'],
  ['Estado de la convocatoria', 'text-center'],
  ['Acciones', 'text-center'],
]

function FilaTabla() {
  return (
    <div className={`grid items-center gap-x-3 px-3 py-3.5 ${COLUMNAS}`}>
      <div className="flex flex-col gap-1.5">
        <Hueco className="h-3.5 w-4/5" />
        <Hueco className="h-3 w-3/5" />
      </div>
      <Hueco className="mx-auto h-3 w-24" />
      <Hueco className="mx-auto h-5 w-20 rounded-full" />
      <Hueco className="mx-auto h-5 w-20 rounded-full" />
      <div className="flex justify-center gap-2">
        <Hueco className="h-11 w-48 rounded-lg" />
        <Hueco className="h-11 w-24 rounded-lg" />
      </div>
    </div>
  )
}

function TarjetaMovil() {
  return (
    <li className={`${CLASE_TARJETA} flex flex-col gap-3 p-4`}>
      <div className="flex flex-col gap-1.5">
        <Hueco className="h-4 w-11/12" />
        <Hueco className="h-4 w-2/3" />
        <Hueco className="mt-0.5 h-3 w-1/2" />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {['w-16', 'w-12'].map((ancho, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Hueco className={`h-3 ${ancho}`} />
            <Hueco className="h-4 w-20" />
          </div>
        ))}
        <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
          <Hueco className="h-3 w-32" />
          <Hueco className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <div className="flex flex-nowrap items-center justify-end gap-2 border-t border-sena-linea/70 pt-3 dark:border-sena-borde/50">
        <Hueco className="h-11 w-44 rounded-lg" />
        <Hueco className="h-11 w-24 rounded-lg" />
      </div>
    </li>
  )
}

export default function EsqueletoMisPostulaciones() {
  return (
    <CargaInicial texto="Cargando postulaciones…">
      <div className={`${CLASE_TARJETA_PLANA} hidden overflow-hidden md:block`}>
        <div className={`grid items-center gap-x-3 px-3 py-3 ${COLUMNAS} ${CLASE_THEAD}`}>
          {ENCABEZADOS.map(([texto, clase]) => (
            <span key={texto} className={`whitespace-nowrap ${clase}`.trim()}>
              {texto}
            </span>
          ))}
        </div>
        <div className="divide-y divide-sena-hundido dark:divide-sena-borde">
          {Array.from({ length: 4 }, (_, i) => (
            <FilaTabla key={i} />
          ))}
        </div>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <TarjetaMovil key={i} />
        ))}
      </ul>
    </CargaInicial>
  )
}
