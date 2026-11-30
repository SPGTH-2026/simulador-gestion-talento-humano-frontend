import { useEffect, useRef } from 'react'
import Icono from '../ui/Icono'
import { useSeccionActiva } from './useSeccionActiva'
import { CLASE_TARJETA } from '../../lib/estilos'

// Índice del documento en un panel delimitado con el borde y el fondo del sistema. En escritorio es una columna a la izquierda que acompaña la lectura (sticky bajo la cabecera, limitada por su contenedor); en
// móvil se pliega en un desplegable de 44 px para que el texto empiece pronto. Los enlaces saltan a las secciones (cada una tiene su ancla).
const CLASE_ENLACE =
  'flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sena/60 motion-reduce:transition-none lg:min-h-8'
const CLASE_INACTIVO = 'text-slate-600 hover:bg-sena-fondo hover:text-sena-azul dark:text-sena-texto-suave dark:hover:bg-white/5 dark:hover:text-white'

// La sección que se está leyendo se ilumina como la página activa del menú superior (mismo fondo y peso) y se anuncia con aria-current.
const CLASE_ACTIVO = 'bg-sena-hundido font-semibold text-sena-azul dark:bg-white/10 dark:text-white'

function Enlaces({ secciones, activa }) {
  return (
    <ol className="flex flex-col">
      {secciones.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} aria-current={s.id === activa ? 'location' : undefined} className={`${CLASE_ENLACE} ${s.id === activa ? CLASE_ACTIVO : CLASE_INACTIVO}`}>
            {s.titulo}
          </a>
        </li>
      ))}
    </ol>
  )
}

export default function IndiceDocumento({ secciones }) {
  const activa = useSeccionActiva(secciones.map((s) => s.id))
  const columna = useRef(null)

  // En escritorio el índice tiene su propio desplazamiento si es largo: mantiene a la vista la sección activa sin mover la página.
  useEffect(() => {
    const nav = columna.current
    const enlace = nav?.querySelector('[aria-current="location"]')
    if (!nav || !enlace) return
    const arriba = enlace.offsetTop
    const abajo = arriba + enlace.offsetHeight
    if (arriba < nav.scrollTop) nav.scrollTop = arriba - 8
    else if (abajo > nav.scrollTop + nav.clientHeight) nav.scrollTop = abajo - nav.clientHeight + 8
  }, [activa])

  return (
    <>
      <details className={`${CLASE_TARJETA} group lg:hidden`}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-4 text-sm font-semibold text-sena-azul focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sena/60 dark:text-sena-texto [&::-webkit-details-marker]:hidden">
          En esta página
          <Icono nombre="chevron" className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <nav aria-label="Índice de la página" className="border-t border-sena-linea p-2 dark:border-sena-borde/60">
          <Enlaces secciones={secciones} activa={activa} />
        </nav>
      </details>
      <nav ref={columna} aria-label="En esta página" className={`${CLASE_TARJETA} sticky top-20 hidden p-3 lg:block lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto`}>
        <p className="px-3 pb-1 pt-1 text-sm font-semibold text-sena-azul dark:text-sena-texto">En esta página</p>
        <Enlaces secciones={secciones} activa={activa} />
      </nav>
    </>
  )
}
