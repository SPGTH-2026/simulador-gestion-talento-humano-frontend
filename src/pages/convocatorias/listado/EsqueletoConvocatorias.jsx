import { CargaInicial, Hueco } from '../../../components/ui/Esqueleto'
import { CLASE_TARJETA_PLANA } from '../../../lib/estilos'

// Esqueleto del listado de convocatorias con la forma de TarjetaConvocatoria: fila superior (identificador de gestión, si el rol lo ve, y
// estados), título de dos líneas y cargo · área, tres chips, la cuadrícula de datos de dos columnas (Apertura, Cierre, Vacantes,
// Documentos y, solo en gestión, Postulaciones enviadas) y el pie de acciones (una acción para el aspirante, dos filas para gestión).
// La rejilla es la del listado real (1, 2 y 3 columnas por ancho de ventana) y se dibujan las filas que caben en cada ancho. Sin 'texto':
// el aviso «Cargando convocatorias…» ya lo da la línea de estado que está sobre los resultados.
// 'extra': el texto que acompaña al valor y suele partirse en otra línea («· todos obligatorios»).
const CELDAS = [
  { ancho: 'w-16' },
  { ancho: 'w-14' },
  { ancho: 'w-16' },
  { ancho: 'w-20', extra: true },
]

function TarjetaFalsa({ conGestion, conIdentificador, clase }) {
  return (
    <li className={`${CLASE_TARJETA_PLANA} flex h-full flex-col p-5 ${clase}`.trim()}>
      <div className={`flex items-start gap-3 ${conIdentificador ? 'justify-between' : 'justify-start'}`}>
        {conIdentificador && <Hueco className="mt-0.5 h-4 w-28" />}
        <div className="flex shrink-0 items-center gap-1.5">
          <Hueco className="h-5 w-16 rounded-full" />
          <Hueco className="h-5 w-20 rounded-full" />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Hueco className="h-5 w-11/12" />
        <Hueco className="h-5 w-2/3" />
        <Hueco className="mt-0.5 h-4 w-1/2" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Hueco className="h-6 w-20 rounded-full" />
        <Hueco className="h-6 w-24 rounded-full" />
        <Hueco className="h-6 w-16 rounded-full" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3.5">
        {CELDAS.map(({ ancho, extra }, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Hueco className={`h-3 ${ancho}`} />
            <Hueco className="h-4 w-20" />
            {extra && <Hueco className="h-3 w-28" />}
          </div>
        ))}
        {conGestion && (
          <div className="flex flex-col gap-1.5">
            <Hueco className="h-3 w-24" />
            <Hueco className="h-3 w-16" />
            <Hueco className="h-4 w-8" />
            <Hueco className="h-3 w-28" />
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-5">
        {conGestion && <Hueco className="h-11 w-full rounded-lg" />}
        <Hueco className="h-11 w-full rounded-lg" />
      </div>
    </li>
  )
}

export default function EsqueletoConvocatorias({ conGestion = false, conIdentificador = false }) {
  return (
    <CargaInicial>
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <TarjetaFalsa
            key={i}
            conGestion={conGestion}
            conIdentificador={conIdentificador}
            clase={i < 2 ? '' : i < 4 ? 'hidden md:flex' : 'hidden xl:flex'}
          />
        ))}
      </ul>
    </CargaInicial>
  )
}
