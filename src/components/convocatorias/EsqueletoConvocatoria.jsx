import Boton from '../ui/Boton'
import { CargaInicial, Hueco } from '../ui/Esqueleto'
import Icono from '../ui/Icono'
import { CLASE_TARJETA } from '../../lib/estilos'

// Esqueleto del detalle de una convocatoria, con la MISMA estructura que DetalleConvocatoria: «Volver», cabecera (título, estado y
// datos), pestañas (solo con la postulación del aspirante) y la tarjeta de condiciones. Sirve igual mientras llega el código de la
// pantalla (fallback de la ruta) y mientras llegan sus datos: así la espera es una sola, sin formas distintas una tras otra.
// Con `onVolver` el botón es real; sin él (aún no se sabe de dónde se vino) conserva su lugar.
export default function EsqueletoConvocatoria({ texto = 'Cargando convocatoria…', onVolver, conPestanas = false }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      {/* «Volver» queda FUERA de la región decorativa (aria-hidden): un botón real ahí sería inalcanzable para lectores de pantalla. */}
      {onVolver ? (
        <Boton variante="fantasma" tamano="tactil" onClick={onVolver} className="-ml-4 self-start">
          <Icono nombre="flechaIzquierda" className="size-4" />
          Volver
        </Boton>
      ) : (
        <Hueco className="h-11 w-24 self-start rounded-lg" />
      )}

      <CargaInicial texto={texto}>
        <div className="flex flex-col gap-4">
          <div className={`${CLASE_TARJETA} flex flex-col gap-3 p-5`}>
            <Hueco className="h-8 w-2/3" />
            <div className="flex flex-wrap items-center gap-2">
              <Hueco className="h-6 w-20 rounded-full" />
              <Hueco className="h-4 w-48" />
            </div>
          </div>

          {conPestanas && (
            <div className="flex gap-6 border-b border-sena-linea/70 pb-3 dark:border-sena-borde/50">
              <Hueco className="h-5 w-24" />
              <Hueco className="h-5 w-32" />
              <Hueco className="h-5 w-24" />
            </div>
          )}

          <div className={`${CLASE_TARJETA} flex flex-col gap-5 p-5`}>
            <Hueco className="h-5 w-56" />
            <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="flex flex-col gap-2 border-b border-sena-linea/60 pb-3 dark:border-sena-borde/40">
                  <Hueco className="h-3 w-24" />
                  <Hueco className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </CargaInicial>
    </div>
  )
}
