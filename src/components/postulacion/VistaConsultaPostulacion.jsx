import { useCallback, useEffect, useState } from 'react'
import { estadoDocumentos } from '../../api/postulacionesDocumentos'
import { mensajeError } from '../../api/mensajeError'
import DatosAspirante from '../evaluacion/DatosAspirante'
import { EtiquetaConIcono } from '../evaluacion/PresentacionEvaluacion'
import Boton from '../ui/Boton'
import { EsqueletoDetalle } from '../ui/Esqueleto'
import { MensajeError } from '../ui/Mensaje'
import { CLASE_CAJA_SUAVE, CLASE_TARJETA, CLASE_TEXTO_FUERTE, CLASE_TEXTO_PARTIDO, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { ESTADO_DOCUMENTO } from '../../lib/evaluacion'
import useVisorDocumento from '../../hooks/useVisorDocumento'

// Consulta de la postulación cuando YA hay un resultado publicado: es historial, no un formulario. Datos personales en lectura (o el
// aviso de que no hay información registrada) y documentos consultables. No muestra instrucciones de completar datos, autorizar ni
// enviar, ni controles de edición. Lee el mismo estado que el panel editable (no inventa ni rellena nada).
export default function VistaConsultaPostulacion({ postulacionId, onEstadoChange }) {
  const [estado, setEstado] = useState({ fase: 'cargando', datos: null, error: '' })
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    let vigente = true
    estadoDocumentos(postulacionId)
      .then((datos) => {
        if (!vigente) return
        setEstado({ fase: 'listo', datos, error: '' })
        onEstadoChange?.(datos)
      })
      .catch((e) => vigente && setEstado({ fase: 'error', datos: null, error: mensajeError(e) }))
    return () => {
      vigente = false
    }
  }, [postulacionId, intento, onEstadoChange])

  const reintentar = useCallback(() => {
    setEstado({ fase: 'cargando', datos: null, error: '' })
    setIntento((n) => n + 1)
  }, [])

  if (estado.fase === 'cargando') return <EsqueletoDetalle texto="Cargando tu postulación…" bloques={2} />
  if (estado.fase === 'error') {
    return (
      <div className="flex flex-col items-start gap-3">
        <MensajeError>{estado.error}</MensajeError>
        <Boton variante="contorno" tamano="tactil" onClick={reintentar}>
          Reintentar
        </Boton>
      </div>
    )
  }

  return <ContenidoConsulta postulacionId={postulacionId} datos={estado.datos} />
}

// Solo la presentación: la usan la consulta con resultado publicado y el panel cuando la postulación ya no se puede editar
// (enviada, o con la convocatoria sin publicar o cerrada). Recibe el estado ya leído, no vuelve a pedirlo.
export function ContenidoConsulta({ postulacionId, datos }) {
  const { abrir, visor } = useVisorDocumento()
  const { datos_personales: personales, documentos } = datos
  return (
    <div className="flex flex-col gap-4">
      {visor}
      {personales?.datos ? (
        <DatosAspirante datos={personales.datos} esMenor={personales.es_menor} titulo="Tus datos personales" descripcion="Los declaraste en esta postulación. Son de solo lectura." />
      ) : (
        <section aria-labelledby="titulo-sin-datos" className={`${CLASE_TARJETA} p-4 sm:p-5`}>
          <h2 id="titulo-sin-datos" className={`text-lg font-semibold ${CLASE_TEXTO_FUERTE}`}>Tus datos personales</h2>
          <p className={`mt-1 text-sm ${CLASE_TEXTO_SUAVE}`}>No hay información registrada para esta postulación.</p>
        </section>
      )}

      <section aria-labelledby="titulo-documentos-consulta" className={`${CLASE_TARJETA} p-4 sm:p-5`}>
        <h2 id="titulo-documentos-consulta" className={`text-lg font-semibold ${CLASE_TEXTO_FUERTE}`}>Documentos de la postulación</h2>
        <ul className="mt-3 flex flex-col divide-y divide-sena-linea/70 dark:divide-sena-borde/50">
          {documentos.map((d) => {
            const e = ESTADO_DOCUMENTO[d.estado] ?? ESTADO_DOCUMENTO.pendiente
            return (
              <li key={d.parametro.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className={`font-medium ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_FUERTE}`}>{d.parametro.nombre}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <EtiquetaConIcono tono={e.tono}>{e.texto}</EtiquetaConIcono>
                    {d.archivo && <span className={`${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_SUAVE}`}>{d.archivo.nombre_original}</span>}
                  </div>
                </div>
                {d.archivo && (
                  <Boton
                    variante="contorno"
                    tamano="tactil"
                    aria-label={`Ver documento: ${d.parametro.nombre}`}
                    onClick={() =>
                      abrir(`/postulaciones/${postulacionId}/documentos/${d.archivo.id}/archivo?inline=1`, {
                        titulo: d.parametro.nombre,
                        nombre: d.archivo.nombre_original,
                      })
                    }
                  >
                    Ver
                  </Boton>
                )}
              </li>
            )
          })}
        </ul>
        {documentos.length === 0 && <p className={`${CLASE_CAJA_SUAVE} mt-3 p-3 text-sm ${CLASE_TEXTO_SUAVE}`}>Esta postulación no tiene documentos registrados.</p>}
      </section>
    </div>
  )
}
