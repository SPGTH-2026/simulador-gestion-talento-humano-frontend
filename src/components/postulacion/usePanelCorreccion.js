import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { obtenerCorreccion, enviarCorreccion } from '../../api/postulacionesDocumentos'
import { mensajeError } from '../../api/mensajeError'

// Corrección que pidió el evaluador: en qué ronda están los documentos marcados, cuáles ya se reemplazaron y si se puede
// enviar. Solo aplica al aspirante; para los demás roles no hay corrección.
export function usePanelCorreccion({ idPostulacion, rol, onCorreccionEnviada, setError }) {
  // Respuesta del servidor sobre la corrección (null si no hay ninguna pendiente).
  const [correccion, setCorreccion] = useState(null)
  const [enviandoCorreccion, setEnviandoCorreccion] = useState(false)
  // Postulación cuya corrección ya respondió el servidor (con datos o con error). Mientras no coincida con la actual, la
  // pantalla de corrección muestra su esqueleto: sin la ronda no se puede saber qué se corrige ni si se puede editar.
  const [resuelta, setResuelta] = useState(null)
  // Si la ronda no se pudo leer NO es «sin correcciones»: se dice y se deja reintentar. {id, mensaje} para que un error de otra
  // postulación no se arrastre a esta.
  const [fallo, setFallo] = useState(null)
  const [intento, setIntento] = useState(0)
  // Lectura en vuelo por postulación: si el efecto se ejecuta dos veces seguidas (StrictMode en desarrollo) comparte UNA petición.
  const enVuelo = useRef({ clave: null, promesa: null })

  useEffect(() => {
    let activo = true
    if (!idPostulacion || rol !== 'aspirante') return undefined
    const clave = `${idPostulacion}|${intento}`
    if (enVuelo.current.clave !== clave) enVuelo.current = { clave, promesa: obtenerCorreccion(idPostulacion) }
    enVuelo.current.promesa
      .then((c) => {
        if (!activo) return
        setCorreccion(c)
        setFallo(null)
      })
      .catch((e) => {
        if (activo) setFallo({ id: idPostulacion, mensaje: mensajeError(e) })
      })
      .finally(() => {
        if (activo) setResuelta(idPostulacion)
      })
    return () => {
      activo = false
    }
  }, [idPostulacion, rol, intento])

  const reintentar = useCallback(() => {
    setResuelta(null)
    setFallo(null)
    setIntento((n) => n + 1)
  }, [])

  // Salen de la RONDA actual (la fija el servidor): los marcados al pedirla y los que ya cambiaron de archivo desde entonces.
  // Un archivo que ya existía antes de la solicitud no cuenta como corregido.
  const ronda = correccion?.correccion?.ronda_actual ?? null
  const marcados = useMemo(() => new Set((ronda?.documentos_marcados ?? []).map(Number)), [ronda])
  const reemplazados = useMemo(() => new Set((ronda?.documentos_reemplazados ?? []).map(Number)), [ronda])
  // Por documento, los puntos de su checklist que el evaluador marcó «No cumple» (para que el aspirante sepa qué corregir).
  const itemsNoCumplidos = useMemo(() => correccion?.items_no_cumplidos ?? {}, [correccion])
  const infoCorreccion = correccion ? { marcados, reemplazados, itemsNoCumplidos } : null
  // La vigencia la decide el servidor (estado de la ronda): pedida, sin responder, con plazo y postulación activos. La
  // pantalla no la recalcula, así coincide siempre con lo que el servidor va a aceptar.
  const correccionVigente = ronda?.estado === 'vigente'
  const corregidos = [...marcados].filter((id) => reemplazados.has(id)).length

  const enviarCorreccionAhora = useCallback(async () => {
    setEnviandoCorreccion(true)
    setError('')
    try {
      await enviarCorreccion(idPostulacion)
      onCorreccionEnviada?.()
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setEnviandoCorreccion(false)
    }
  }, [idPostulacion, onCorreccionEnviada, setError])

  // Se relee JUNTO con el estado del documento: así «N de M corregidos» y el botón de enviar cambian a la vez.
  const releerCorreccion = useCallback(
    (id) =>
      rol === 'aspirante'
        ? obtenerCorreccion(id)
            .then(setCorreccion)
            .catch(() => {})
        : Promise.resolve(),
    [rol],
  )

  const cargada = !idPostulacion || rol !== 'aspirante' || resuelta === idPostulacion

  const errorCarga = fallo && fallo.id === idPostulacion ? fallo.mensaje : ''

  return {
    cargada,
    errorCarga,
    reintentar,
    correccion,
    marcados,
    infoCorreccion,
    correccionVigente,
    corregidos,
    enviandoCorreccion,
    enviarCorreccionAhora,
    releerCorreccion,
  }
}
