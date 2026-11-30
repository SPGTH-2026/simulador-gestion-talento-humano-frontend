import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { EtiquetaConIcono } from '../evaluacion/PresentacionEvaluacion'
import Boton from '../ui/Boton'
import Icono from '../ui/Icono'
import { MensajeError } from '../ui/Mensaje'
import { CLASE_TARJETA, CLASE_TEXTO_FUERTE, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { ESTADO_DECISION } from '../../lib/seleccion'
import { formatearFechaHoraExacta } from '../../lib/ventanaPostulacion'

const ID_RESULTADO_SELECCION = 'resultado-seleccion'

// «Resultado de selección» de UNA postulación propia, independiente de los documentos (se ve aunque ya no sean editables o la
// convocatoria esté cerrada). Antes de publicar solo dice que está pendiente: el servidor no manda decisiones internas. Es el destino
// del aviso («#resultado-seleccion»): al terminar de cargar lleva hasta aquí y deja el foco en el título.
// Recibe el estado ya leído (useResultadoSeleccion) para que la pantalla y el bloque no pidan lo mismo dos veces.
export default function BloqueResultadoSeleccion({ resultado, convocatoria }) {
  const { fase, datos, error, reintentar } = resultado
  const { hash } = useLocation()
  const titulo = useRef(null)

  // Con el aviso, espera a que los datos estén para ir al bloque (antes no existe el título al que llevar).
  const alDestino = hash === `#${ID_RESULTADO_SELECCION}` && fase !== 'cargando' && (fase === 'error' || datos?.aplica)
  useEffect(() => {
    if (!alDestino) return
    const el = titulo.current
    if (!el) return
    // Solo se desplaza el contenido (<main>): scrollIntoView también movía el marco de la aplicación.
    const contenedor = el.closest('main')
    if (contenedor) contenedor.scrollTo({ top: el.getBoundingClientRect().top - contenedor.getBoundingClientRect().top + contenedor.scrollTop - 16 })
    el.focus({ preventScroll: true })
  }, [alDestino])

  // Cargando: la pantalla ya muestra su esqueleto; no se dibuja un segundo. Sin participación (borrador, retirada) no hay bloque.
  if (fase === 'cargando' || (fase === 'listo' && !datos.aplica)) return null

  const decision = datos?.publicado ? ESTADO_DECISION[datos.resultado] : null
  return (
    <section id={ID_RESULTADO_SELECCION} aria-labelledby="titulo-resultado-seleccion" className={`${CLASE_TARJETA} scroll-mt-4 p-4 sm:p-5`}>
      <h2 id="titulo-resultado-seleccion" ref={titulo} tabIndex={-1} className={`text-lg font-semibold focus:outline-none ${CLASE_TEXTO_FUERTE}`}>
        Resultado de selección de tu postulación
      </h2>
      {convocatoria && <p className={`mt-0.5 text-sm font-medium ${CLASE_TEXTO_SUAVE}`}>Convocatoria: {convocatoria}</p>}

      {fase === 'error' && (
        <div className="mt-3 flex flex-col items-start gap-3">
          <MensajeError>{error}</MensajeError>
          <Boton variante="contorno" tamano="tactil" onClick={reintentar}>
            Reintentar
          </Boton>
        </div>
      )}

      {fase === 'listo' && !datos.publicado && (
        <p className={`mt-2 text-sm ${CLASE_TEXTO_SUAVE}`}>
          El resultado final de selección de esta convocatoria está pendiente de publicación. Cuando se publique, lo verás aquí y te
          avisaremos.
        </p>
      )}

      {decision && (
        <div className="mt-3 flex flex-col items-start gap-2">
          <EtiquetaConIcono tono={decision.tono} icono={<Icono nombre={decision.icono} className="size-3.5" />}>
            {decision.texto}
          </EtiquetaConIcono>
          <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>Resultado publicado el {formatearFechaHoraExacta(datos.publicado_at)}.</p>
        </div>
      )}
    </section>
  )
}
