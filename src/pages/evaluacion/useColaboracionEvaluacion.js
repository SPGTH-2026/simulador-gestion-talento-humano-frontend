import { useEffect, useRef, useState } from 'react'
import { latidoColaboracion } from '../../api/evaluaciones'

// Cada cuánto avisa la pantalla que sigue abierta y revisa si otra persona guardó cambios. No es tiempo real exacto: un cambio
// ajeno tarda hasta este tiempo en verse. El servidor da por «presente» a quien avisó hace menos de 30 s.
export const INTERVALO_COLABORACION_MS = 8000

// Mantiene al día quién más tiene abierta esta evaluación y avisa cuando otra persona guardó cambios. Cada aspirante tiene UNA
// evaluación compartida: si la revisión que informa el servidor no es la que esta pantalla conoce, llama a `alCambiarRevision`
// para que la pantalla cargue la evaluación y mezcle los cambios. Solo consulta con la pestaña visible (y al volver a verla,
// de inmediato); mientras se está guardando (`pausado`) no compara, para no confundir el propio guardado con un cambio ajeno.
export function useColaboracionEvaluacion(postulacionId, { revision = null, alCambiarRevision, pausado = false } = {}) {
  const [presentes, setPresentes] = useState([])
  const ultimo = useRef({ revision, alCambiarRevision, pausado })

  useEffect(() => {
    ultimo.current = { revision, alCambiarRevision, pausado }
  })

  useEffect(() => {
    if (!postulacionId) return undefined

    let vivo = true
    let temporizador = null

    const consultar = async () => {
      if (document.visibilityState === 'visible') {
        try {
          const { data } = await latidoColaboracion(postulacionId)
          if (!vivo) return
          setPresentes(data.presentes ?? [])

          const { revision: conocida, alCambiarRevision: avisar, pausado: guardando } = ultimo.current
          if (!guardando && data.revision != null && data.revision !== conocida) await avisar?.(data.revision)
        } catch {
          // Es una comodidad: si falla una consulta se conserva lo último que se vio y se reintenta en la siguiente.
        }
      }
      if (vivo) temporizador = setTimeout(consultar, INTERVALO_COLABORACION_MS)
    }

    const alVolver = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(temporizador)
        consultar()
      }
    }

    consultar()
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      vivo = false
      clearTimeout(temporizador)
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [postulacionId])

  return { presentes }
}
