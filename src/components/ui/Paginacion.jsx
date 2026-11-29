import { useEffect, useRef, useState } from 'react'
import Icono from './Icono'
import Boton from './Boton'
import { CLASE_TEXTO_SUAVE } from '../../lib/estilos'

// Paginación del servidor para las listas.
//  - Con una sola página no hay nada que paginar: solo se dice el total, en singular o plural ("1 candidato", "2 convocatorias").
//  - Con varias: «Anterior», números de página y «Siguiente». Cada número lleva directo a esa página; la actual se marca (color y
//    aria-current="page"). Siempre se ven la primera y la última y, si hay muchas, puntos suspensivos: nunca más de 7 números (5 en
//    un contenedor estrecho), así que no crece con el total ni se comprime para caber.
//  - Resumen («Página x de y · n elementos») a la izquierda y la navegación agrupada a la derecha; en un contenedor estrecho, el
//    resumen arriba y la navegación debajo.
//  - Se usa aria-disabled y no 'disabled' en Anterior y Siguiente: al llegar a un extremo (o mientras llega la otra página) el botón con
//    el foco no debe perderlo. Los clics se ignoran mientras está inactivo, así no se piden páginas en ráfaga.
// Alto táctil de 44 px, como el resto del sistema. Mide su propio ancho (no el de la pantalla) porque vive en columnas de anchos distintos.
const ANCHO_ESTRECHO = 440

/** Páginas que se muestran: números y 'inicio'/'fin' donde van los puntos suspensivos. `max` es 7 (normal) o 5 (estrecho). */
export function paginasVisibles(actual, ultima, max = 7) {
  if (ultima <= max) return Array.from({ length: ultima }, (_, i) => i + 1)
  const bloque = max - 2 // páginas contiguas pegadas a un extremo
  if (actual <= max - 3) return [...Array.from({ length: bloque }, (_, i) => i + 1), 'fin', ultima]
  if (actual >= ultima - (max - 4)) return [1, 'inicio', ...Array.from({ length: bloque }, (_, i) => ultima - bloque + 1 + i)]
  const mitad = (max - 5) / 2
  return [1, 'inicio', ...Array.from({ length: max - 4 }, (_, i) => actual - mitad + i), 'fin', ultima]
}

function useEstrecho() {
  const ref = useRef(null)
  const [estrecho, setEstrecho] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const medir = () => setEstrecho(el.getBoundingClientRect().width < ANCHO_ESTRECHO)
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])
  return [ref, estrecho]
}

export default function Paginacion({ meta, singular, plural, etiqueta, ocupado = false, onPagina, className = '' }) {
  const [ref, estrecho] = useEstrecho()
  const total = meta.total ?? 0
  const ultima = Math.max(meta.last_page ?? 1, 1)
  const nombre = total === 1 ? singular : plural

  if (ultima <= 1) {
    return (
      <p className={`text-sm ${CLASE_TEXTO_SUAVE} ${className}`.trim()} aria-live="polite">
        <span className="tabular-nums">{total}</span> {nombre}
      </p>
    )
  }

  const actual = meta.current_page ?? 1
  const enPrimera = actual <= 1
  const enUltima = actual >= ultima
  const ir = (n, inactivo) => () => {
    if (!inactivo) onPagina(n)
  }
  const textoBoton = estrecho ? 'sr-only' : ''
  const BASE_NUMERO = 'min-w-11 px-2! tabular-nums aria-disabled:cursor-not-allowed'

  return (
    <div ref={ref} className={`@container ${className}`.trim()}>
      <nav aria-label={etiqueta} className="flex flex-col gap-2 text-sm @min-[640px]:flex-row @min-[640px]:items-center @min-[640px]:justify-between">
        <p className={`${CLASE_TEXTO_SUAVE} [overflow-wrap:anywhere]`} aria-live="polite">
          Página <span className="tabular-nums">{actual}</span> de <span className="tabular-nums">{ultima}</span>
          {' · '}
          <span className="tabular-nums">{total}</span> {nombre}
        </p>
        <ul className="flex flex-wrap items-center gap-1">
          <li>
            <Boton
              variante="contorno"
              tamano="flexible"
              className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
              aria-label="Página anterior"
              aria-disabled={ocupado || enPrimera}
              onClick={ir(actual - 1, ocupado || enPrimera)}
            >
              <Icono nombre="flechaIzquierda" className="size-4" />
              <span className={textoBoton}>Anterior</span>
            </Boton>
          </li>
          {paginasVisibles(actual, ultima, estrecho ? 5 : 7).map((p) =>
            typeof p === 'string' ? (
              <li key={p} aria-hidden="true" className={`min-w-6 text-center ${CLASE_TEXTO_SUAVE}`}>
                …
              </li>
            ) : (
              <li key={p}>
                <Boton
                  variante={p === actual ? 'primario' : 'contorno'}
                  tamano="flexible"
                  className={BASE_NUMERO}
                  aria-label={`Página ${p}`}
                  aria-current={p === actual ? 'page' : undefined}
                  aria-disabled={ocupado && p !== actual}
                  onClick={ir(p, ocupado || p === actual)}
                >
                  {p}
                </Boton>
              </li>
            ),
          )}
          <li>
            <Boton
              variante="contorno"
              tamano="flexible"
              className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
              aria-label="Página siguiente"
              aria-disabled={ocupado || enUltima}
              onClick={ir(actual + 1, ocupado || enUltima)}
            >
              <span className={textoBoton}>Siguiente</span>
              <Icono nombre="flechaDerecha" className="size-4" />
            </Boton>
          </li>
        </ul>
      </nav>
    </div>
  )
}
