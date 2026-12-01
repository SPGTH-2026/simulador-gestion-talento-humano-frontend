import { useId, useState } from 'react'
import Etiqueta from '../../components/ui/Etiqueta'
import Icono from '../../components/ui/Icono'
import { CLASE_FILA, CLASE_META_DD, CLASE_META_DT, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import AccionesFicha from './AccionesFicha'
import ResumenInstructores from './ResumenInstructores'
import { INSTRUCTORES_EN_TABLA, TEXTO_SIN_REGISTRO } from './constantesFichas'

// Ficha en un ancho angosto: se ve lo esencial (código, programa y estado) y el resto, con las acciones, se despliega con el botón de la
// fila. Sustituye a la tabla de 7 columnas, que obligaba a desplazarse de lado para llegar a los datos y a las acciones.
export default function FichaDesplegable({ ficha, acciones }) {
  const [abierta, setAbierta] = useState(false)
  const idDetalle = useId()
  return (
    <li className={CLASE_FILA}>
      <button
        type="button"
        aria-expanded={abierta}
        aria-controls={idDetalle}
        onClick={() => setAbierta(!abierta)}
        className="flex min-h-11 w-full items-start gap-3 p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sena"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-slate-800 [overflow-wrap:anywhere] dark:text-sena-texto">Ficha {ficha.codigo}</span>
          <span className={`block text-xs [overflow-wrap:anywhere] ${abierta ? '' : 'line-clamp-2'} ${CLASE_TEXTO_SUAVE}`}>{ficha.nombre_programa}</span>
          <Etiqueta tono={ficha.estado === 'activa' ? 'exito' : 'neutral'} className="mt-2 whitespace-nowrap">
            {ficha.estado === 'activa' ? 'Activa' : 'Cerrada'}
          </Etiqueta>
        </span>
        <span className="flex shrink-0 items-center gap-1 pt-0.5 text-xs font-semibold text-sena-azul dark:text-sena-texto">
          {abierta ? 'Ver menos' : 'Ver más'}
          <Icono nombre="chevron" className={`size-4 transition-transform motion-reduce:transition-none ${abierta ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {abierta && (
        <div id={idDetalle} className="flex flex-col gap-4 px-3 pb-4">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5">
            <div>
              <dt className={CLASE_META_DT}>Convocatorias</dt>
              <dd className={CLASE_META_DD}>{ficha.convocatorias_count}</dd>
            </div>
            <div>
              <dt className={CLASE_META_DT}>Aspirantes y aprendices</dt>
              <dd className={CLASE_META_DD}>{ficha.usuarios_count}</dd>
            </div>
            <div className="col-span-2">
              <dt className={CLASE_META_DT}>Creada por</dt>
              <dd className={CLASE_META_DD}>{ficha.creado_por ? ficha.creado_por.name : <span className={CLASE_TEXTO_SUAVE}>{TEXTO_SIN_REGISTRO}</span>}</dd>
            </div>
            <div className="col-span-2">
              <dt className={CLASE_META_DT}>Instructores</dt>
              <dd className={CLASE_META_DD}>
                <ResumenInstructores instructores={ficha.instructores} maximo={INSTRUCTORES_EN_TABLA} />
              </dd>
            </div>
          </dl>
          <div className="flex justify-center border-t border-sena-linea/70 pt-3 dark:border-sena-borde/50">
            <AccionesFicha ficha={ficha} {...acciones(ficha)} />
          </div>
        </div>
      )}
    </li>
  )
}
