import { useCallback, useEffect, useState } from 'react'
import { resultadoSeleccion } from '../../api/postulaciones'
import { mensajeError } from '../../api/mensajeError'

// Resultado de selección de UNA postulación propia: fase 'cargando' | 'listo' | 'error'. Lo usa la pantalla para decidir qué
// mostrar (consulta si ya hay resultado publicado) y el bloque para dibujarlo: así se pide una sola vez.
export function useResultadoSeleccion(postulacionId, activo = true) {
  const [estado, setEstado] = useState({ fase: 'cargando', datos: null, error: '' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!activo) return undefined
    let vigente = true
    resultadoSeleccion(postulacionId)
      .then((datos) => vigente && setEstado({ fase: 'listo', datos, error: '' }))
      .catch((e) => vigente && setEstado({ fase: 'error', datos: null, error: mensajeError(e) }))
    return () => {
      vigente = false
    }
  }, [postulacionId, intento, activo])

  const reintentar = useCallback(() => {
    setEstado({ fase: 'cargando', datos: null, error: '' })
    setIntento((n) => n + 1)
  }, [])

  return { ...estado, reintentar, publicado: estado.fase === 'listo' && estado.datos?.publicado === true }
}
