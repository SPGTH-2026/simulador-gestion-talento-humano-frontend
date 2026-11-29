import { menu } from '../config/menu'
import { ALIAS_DE_PANTALLA, DETALLE_CONVOCATORIA, origenDe } from './menuActivo'

// Ruta de navegación ("Evaluación / Evaluar aspirantes") para la barra
// superior. Se deduce del menú: no hay una segunda lista que mantener.
//
// Cada tramo es { texto, to }; el último es la página actual y no lleva 'to'.
// Una dirección con parámetros toma el destino más largo del menú que la
// contiene y añade un tramo propio si es una pantalla distinta del destino
// (detalle, edición, evaluar). Esas pantallas no están en el menú, por eso
// sus nombres viven aquí, aparte del router. Una dirección que no pertenece
// a ningún destino (por ejemplo /notificaciones) no tiene ruta.
// `can` (opcional) deja solo lo que el usuario ve en el menú: un módulo con un solo hijo visible se muestra como enlace
// directo ("Convocatorias"), igual que en el menú lateral, y no como "Convocatorias / Listado".
function destinosDe(can) {
  return menu.flatMap((item) => {
    if (item.children) {
      const hijos = can ? item.children.filter((hijo) => can(hijo.permiso)) : item.children
      const directo = Boolean(can) && hijos.length <= 1 && !item.acordeon
      return hijos.map((hijo) => ({
        to: hijo.to,
        tramos: directo ? [{ texto: item.label, to: hijo.to }] : [{ texto: item.label }, { texto: hijo.label, to: hijo.to }],
      }))
    }
    return item.to ? [{ to: item.to, tramos: [{ texto: item.label, to: item.to }] }] : []
  })
}

// 'soloRegreso': no repite el nombre del módulo (en Evaluación sería
// "Evaluación / Evaluar aspirantes / Evaluar…"): queda el enlace de regreso al
// listado y la pantalla actual.
const SUBPANTALLAS = [
  { patron: /^\/evaluacion\/evaluar(\/[^/]+)?$/, texto: 'Evaluación individual', soloRegreso: true },
  { patron: /\/editar$/, texto: 'Edición' },
  { patron: /^\/(convocatorias|documentos)\/[^/]+$/, texto: 'Detalle' },
]

export function migasDe(pathname, { can, desde } = {}) {
  const DESTINOS = destinosDe(can)
  // Pantalla abierta desde otra (p. ej. el detalle de una convocatoria desde «Mis postulaciones»): la ruta nace de allí.
  const origen = origenDe(desde)
  if (origen && DETALLE_CONVOCATORIA.test(pathname)) return [{ texto: origen.texto, to: origen.to }, { texto: 'Convocatoria' }]

  // Pantallas que viven en otra dirección pero pertenecen a una opción del menú
  // (ver ALIAS_DE_PANTALLA): "Mis documentos / Documentos de la postulación".
  const alias = ALIAS_DE_PANTALLA.find(({ patron }) => patron.test(pathname))
  if (alias) {
    const destino = DESTINOS.find((d) => d.to === alias.destino)
    if (destino) return [...destino.tramos.map(({ texto, to }) => ({ texto, to })), { texto: alias.texto }]
  }

  let mejor = null
  for (const d of DESTINOS) {
    const coincide = d.to === '/' ? pathname === '/' : pathname === d.to || pathname.startsWith(`${d.to}/`)
    if (coincide && (!mejor || d.to.length > mejor.to.length)) mejor = d
  }
  if (!mejor) return []

  // El tramo del menú es la página actual solo si estamos exactamente en su
  // destino; si hay una subpantalla, pasa a ser un enlace de regreso.
  const sub = pathname === mejor.to ? null : SUBPANTALLAS.find(({ patron }) => patron.test(pathname))
  if (sub) return [...(sub.soloRegreso ? mejor.tramos.slice(-1) : mejor.tramos), { texto: sub.texto }]
  return mejor.tramos.map(({ texto, to }, i) => (i === mejor.tramos.length - 1 ? { texto } : { texto, to }))
}
