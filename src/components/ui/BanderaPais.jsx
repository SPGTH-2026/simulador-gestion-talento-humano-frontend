import { useSyncExternalStore } from 'react'

// Banderas del selector de teléfono. Son SVG y no emojis: en Windows (Chrome y Edge) los emojis de bandera se ven como dos letras.
// Todos los países salen de `country-flag-icons`, que se carga UNA vez y en un archivo aparte (solo al mostrar la primera bandera).
// Mientras llega, los 11 países principales usan los dibujos propios de abajo y el resto no muestra nada. Son decorativas
// (aria-hidden): el país va escrito en el nombre del selector y de cada opción.
let todas = null
let promesa = null
const oyentes = new Set()
const cargar = () => {
  promesa ??= import('country-flag-icons/string/3x2')
    .then((m) => {
      todas = { ...m }
      oyentes.forEach((avisar) => avisar())
    })
    .catch(() => {})
}
const suscribir = (avisar) => {
  oyentes.add(avisar)
  cargar()
  return () => oyentes.delete(avisar)
}
const instantanea = () => todas
const urls = new Map()
const urlDe = (iso) => {
  if (!urls.has(iso)) urls.set(iso, `data:image/svg+xml,${encodeURIComponent(todas[iso])}`)
  return urls.get(iso)
}

// Dibujos propios de respaldo (formas simplificadas, colores oficiales).
const A = '#FCD116'
const AZ = '#003893'
const R = '#CE1126'
const B = '#FFFFFF'

const franjas = (colores, pesos) => {
  const total = pesos.reduce((a, b) => a + b, 0)
  let y = 0
  return colores.map((c, i) => {
    const h = (pesos[i] / total) * 24
    const rect = <rect key={i} x="0" y={y} width="36" height={h} fill={c} />
    y += h
    return rect
  })
}
const verticales = (colores) => colores.map((c, i) => <rect key={i} x={i * 12} y="0" width="12" height="24" fill={c} />)

const BANDERAS = {
  CO: () => franjas([A, AZ, R], [2, 1, 1]),
  EC: () => franjas([A, AZ, R], [2, 1, 1]),
  VE: () => franjas([A, AZ, R], [1, 1, 1]),
  ES: () => franjas([R, A, R], [1, 2, 1]),
  AR: () => franjas(['#74ACDF', B, '#74ACDF'], [1, 1, 1]),
  PE: () => verticales([R, B, R]),
  MX: () => verticales(['#006847', B, '#CE1126']),
  CL: () => (
    <>
      <rect width="36" height="12" fill={B} />
      <rect y="12" width="36" height="12" fill="#D52B1E" />
      <rect width="12" height="12" fill="#0039A6" />
    </>
  ),
  PA: () => (
    <>
      <rect width="36" height="24" fill={B} />
      <rect x="18" width="18" height="12" fill="#D21034" />
      <rect y="12" width="18" height="12" fill="#005293" />
    </>
  ),
  BR: () => (
    <>
      <rect width="36" height="24" fill="#009C3B" />
      <polygon points="18,3 33,12 18,21 3,12" fill="#FFDF00" />
      <circle cx="18" cy="12" r="5" fill="#002776" />
    </>
  ),
  US: () => (
    <>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={(i * 24) / 7} width="36" height={24 / 7} fill={i % 2 === 0 ? '#B22234' : B} />
      ))}
      <rect width="16" height={(24 / 7) * 4} fill="#3C3B6E" />
    </>
  ),
}

export default function BanderaPais({ iso, className = 'h-4 w-6' }) {
  const completas = useSyncExternalStore(suscribir, instantanea)
  const clase = `${className} shrink-0 rounded-[2px] ring-1 ring-black/20`
  if (completas?.[iso]) return <img src={urlDe(iso)} alt="" aria-hidden="true" className={`${clase} object-cover`} />
  const dibujo = BANDERAS[iso]
  if (!dibujo) return null
  return (
    <svg viewBox="0 0 36 24" aria-hidden="true" focusable="false" className={clase}>
      {dibujo()}
    </svg>
  )
}
