import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { resultadoSeleccion } from '../../api/postulaciones'
import { mensajeError } from '../../api/mensajeError'
import { EtiquetaConIcono } from '../evaluacion/PresentacionEvaluacion'
import Boton from '../ui/Boton'
import { Hueco, CargaInicial } from '../ui/Esqueleto'
import Icono from '../ui/Icono'
import { MensajeError } from '../ui/Mensaje'
import { CLASE_TARJETA, CLASE_TEXTO_FUERTE, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { ESTADO_DECISION } from '../../lib/seleccion'
import { formatearFechaHoraExacta } from '../../lib/ventanaPostulacion'

const ID_RESULTADO_SELECCION = 'resultado-seleccion'

// «Resultado de selección» de UNA postulación propia, independiente de los documentos (se ve aunque ya no sean editables o la
// convocatoria esté cerrada). Antes de publicar solo dice que está pendiente: el servidor no manda decisiones internas. Es el destino
// del aviso («#resultado-seleccion»): al terminar de cargar lleva hasta aquí y deja el foco en el título.
export default function BloqueResultadoSeleccion({ postulacionId }) {
  const { hash } = useLocation()
  const [estado, setEstado] = useState({ fase: 'cargando', datos: null, error: '' })
  const [intento, setIntento] = useState(0)
  const titulo = useRef(null)

  useEffect(() => {
    let activo = true
    resultadoSeleccion(postulacionId)
      .then((datos) => activo && setEstado({ fase: 'listo', datos, error: '' }))
      .catch((e) => activo && setEstado({ fase: 'error', datos: null, error: mensajeError(e) }))
    return () => {
      activo = false
    }
  }, [postulacionId, intento])

  const reintentar = useCallback(() => {
    setEstado({ fase: 'cargando', datos: null, error: '' })
    setIntento((n) => n + 1)
  }, [])

  // Con el aviso, espera a que los datos estén para ir al bloque (antes no existe el título al que llevar).
  const alDestino = hash === `#${ID_RESULTADO_SELECCION}` && estado.fase !== 'cargando' && (estado.fase === 'error' || estado.datos?.aplica)
  useEffect(() => {
    if (!alDestino) return
    titulo.current?.scrollIntoView({ block: 'start' })
    titulo.current?.focus({ preventScroll: true })
  }, [alDestino])

  if (estado.fase === 'listo' && !estado.datos.aplica) return null

  const d = estado.datos
  const decision = d?.publicado ? ESTADO_DECISION[d.resultado] : null
  return (
    <section id={ID_RESULTADO_SELECCION} aria-labelledby="titulo-resultado-seleccion" className={`${CLASE_TARJETA} scroll-mt-4 p-4 sm:p-5`}>
      <h2 id="titulo-resultado-seleccion" ref={titulo} tabIndex={-1} className={`text-lg font-semibold focus:outline-none ${CLASE_TEXTO_FUERTE}`}>
        Resultado de selección de tu postulación
      </h2>

      {estado.fase === 'cargando' && (
        <CargaInicial texto="Cargando el resultado de selección…" className="mt-3">
          <Hueco className="h-6 w-40 rounded-full" />
          <Hueco className="mt-2 h-3 w-2/3" />
        </CargaInicial>
      )}

      {estado.fase === 'error' && (
        <div className="mt-3 flex flex-col items-start gap-3">
          <MensajeError>{estado.error}</MensajeError>
          <Boton variante="contorno" tamano="tactil" onClick={reintentar}>
            Reintentar
          </Boton>
        </div>
      )}

      {estado.fase === 'listo' && !d.publicado && (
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
          <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>Resultado publicado el {formatearFechaHoraExacta(d.publicado_at)}.</p>
        </div>
      )}
    </section>
  )
}
