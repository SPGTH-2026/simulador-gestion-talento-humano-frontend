// Vista previa del enlace (Open Graph): las apps de mensajería leen el HTML tal como llega, sin ejecutar JavaScript, y exigen URL absolutas
// para la imagen. En index.html se escribe __SITE_URL__ y aquí se cambia por el dominio real al compilar:
//   1) VITE_SITE_URL, si se define (por ejemplo un dominio propio);
//   2) el dominio de producción que Vercel entrega en VERCEL_PROJECT_PRODUCTION_URL;
//   3) vacío (rutas relativas): solo para desarrollo y compilaciones locales, donde nadie comparte el enlace.
export function dominioDelSitio(entorno = process.env) {
  const propio = (entorno.VITE_SITE_URL || '').trim().replace(/\/+$/, '')
  if (propio) return propio
  const vercel = (entorno.VERCEL_PROJECT_PRODUCTION_URL || '').trim()
  return vercel ? `https://${vercel}` : ''
}

export default function metaEnlace() {
  return {
    name: 'spgth-meta-enlace',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', dominioDelSitio()),
  }
}
