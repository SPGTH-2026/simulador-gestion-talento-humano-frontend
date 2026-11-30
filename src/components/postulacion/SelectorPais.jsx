import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CLASE_CAMPO } from '../../lib/estilos'
import { PAISES_TELEFONO, paisDe } from '../../lib/camposPersonales'
import BanderaPais from '../ui/BanderaPais'
import Icono from '../ui/Icono'

// Quita tildes y mayúsculas para que «peru» encuentre «Perú».
const normalizar = (texto) => String(texto).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

// Lista de países para el código del teléfono. Cerrada muestra solo el código («+57»); abierta trae un buscador por nombre o código y
// la lista completa de países. Elegir uno entrega su código (varios países comparten uno, p. ej. +1).
export default function SelectorPais({ etiqueta, codigo, onElegir, deshabilitado = false }) {
  const [abierto, setAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const contenedor = useRef(null)
  const idLista = useId()

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda).replace(/^\+/, '')
    if (!q) return PAISES_TELEFONO
    return PAISES_TELEFONO.filter((p) => normalizar(p.nombre).includes(q) || p.codigo.startsWith(q))
  }, [busqueda])

  useEffect(() => {
    if (!abierto) return undefined
    const fuera = (e) => {
      if (!contenedor.current?.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [abierto])

  const cerrar = () => {
    setAbierto(false)
    setBusqueda('')
  }

  return (
    <div
      ref={contenedor}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && abierto) {
          e.stopPropagation()
          cerrar()
        }
      }}
    >
      <button
        type="button"
        aria-label={etiqueta}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? idLista : undefined}
        disabled={deshabilitado}
        onClick={() => setAbierto((v) => !v)}
        className={`${CLASE_CAMPO} flex items-center justify-center gap-1.5 px-1.5 text-center`}
      >
        <BanderaPais iso={paisDe(codigo)?.iso} />
        <span className="tabular-nums">+{codigo}</span>
        <Icono nombre="chevron" className="size-3 shrink-0 opacity-70" />
      </button>

      {abierto && (
        <div className="absolute left-0 top-full z-20 mt-1 w-64 rounded-lg border border-sena-linea bg-white p-2 shadow-lg dark:border-sena-borde dark:bg-sena-superficie">
          <input
            type="search"
            autoFocus
            aria-label="Buscar país"
            placeholder="Buscar país o código"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={CLASE_CAMPO}
          />
          <ul id={idLista} role="listbox" aria-label="Países" className="mt-2 max-h-56 overflow-y-auto">
            {filtrados.length === 0 && <li className="px-2 py-1.5 text-sm text-sena-azul/70 dark:text-sena-texto/70">Sin resultados</li>}
            {filtrados.map((pais) => (
              <li key={pais.iso} role="option" aria-selected={pais.codigo === codigo && pais.principal}>
                <button
                  type="button"
                  onClick={() => {
                    onElegir(pais.codigo)
                    cerrar()
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-sm text-sena-azul hover:bg-sena-linea/50 dark:text-sena-texto dark:hover:bg-sena-borde/40"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {/* Banderas dibujadas (SVG) para los países que las tienen; el resto conserva el hueco para que los nombres queden alineados. */}
                    <span className="grid w-6 shrink-0 place-items-center">
                      <BanderaPais iso={pais.iso} />
                    </span>
                    <span>{pais.nombre}</span>
                  </span>
                  <span className="text-sena-azul/70 dark:text-sena-texto/70">+{pais.codigo}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
