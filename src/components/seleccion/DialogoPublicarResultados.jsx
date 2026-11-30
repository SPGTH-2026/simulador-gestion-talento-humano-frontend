import { useEffect, useId, useRef, useState } from 'react'
import { publicarResultados, resumenPublicacion } from '../../api/seleccion'
import { mensajeError } from '../../api/mensajeError'
import Boton from '../ui/Boton'
import Dialogo from '../ui/Dialogo'
import { MensajeAviso, MensajeError } from '../ui/Mensaje'
import Rueda from '../ui/Rueda'
import { agruparMotivos } from '../../lib/motivosEvaluacionPendiente'
import { CLASE_CAJA_SUAVE, CLASE_TEXTO_FUERTE, CLASE_TEXTO_PARTIDO, CLASE_TEXTO_SUAVE } from '../../lib/estilos'

const Fila = ({ titulo, valor, nota }) => (
  <li className="flex items-baseline justify-between gap-3">
    <span className={CLASE_TEXTO_FUERTE}>
      {titulo}
      {nota && <span className={`block text-xs ${CLASE_TEXTO_SUAVE}`}>{nota}</span>}
    </span>
    <span className={`text-lg font-semibold tabular-nums ${CLASE_TEXTO_FUERTE}`}>{valor}</span>
  </li>
)

// Resumen previo y confirmación de «Publicar resultados». Lee el estado actual al abrirse (nada se publica hasta confirmar) y lo vuelve a
// leer si el servidor rechaza la publicación: los bloqueos que se ven son siempre los vigentes.
export default function DialogoPublicarResultados({ convocatoriaId, onPublicada, onCerrar }) {
  const idTitulo = useId()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [confirmado, setConfirmado] = useState(false)
  const montado = useRef(true)

  useEffect(() => {
    montado.current = true
    resumenPublicacion(convocatoriaId)
      .then((d) => montado.current && setDatos(d))
      .catch((e) => montado.current && setError(mensajeError(e)))
    return () => {
      montado.current = false
    }
  }, [convocatoriaId])

  const confirmar = async () => {
    setEnviando(true)
    setError('')
    try {
      const res = await publicarResultados(convocatoriaId, confirmado)
      if (montado.current) onPublicada(res)
    } catch (e) {
      if (!montado.current) return
      setError(e.response?.status === 409 ? (e.response.data?.message ?? 'No se pueden publicar los resultados todavía.') : mensajeError(e))
      if (e.response?.status === 409) setDatos(await resumenPublicacion(convocatoriaId).catch(() => datos))
    } finally {
      if (montado.current) setEnviando(false)
    }
  }

  const r = datos?.resumen
  return (
    <Dialogo idTitulo={idTitulo} onCerrar={enviando ? () => {} : onCerrar} className="max-w-xl">
      <div className="flex flex-col gap-4 p-5 sm:p-6" aria-busy={datos == null && !error}>
        <div>
          <h2 id={idTitulo} className={`text-lg font-bold ${CLASE_TEXTO_FUERTE}`}>Publicar resultados de selección</h2>
          <p className={`mt-1 text-sm ${CLASE_TEXTO_SUAVE}`}>Cada aspirante verá su resultado en su postulación y recibirá un aviso.</p>
        </div>

        {error && <MensajeError>{error}</MensajeError>}
        {datos == null && !error && (
          <p className={`flex items-center gap-2.5 text-sm ${CLASE_TEXTO_SUAVE}`}>
            <Rueda /> Revisando los resultados…
          </p>
        )}

        {datos && (
          <>
            <div className={`${CLASE_CAJA_SUAVE} flex flex-col gap-3 p-3`}>
              <p className={`text-sm font-medium ${CLASE_TEXTO_FUERTE}`}>
                Se harán visibles <span className="tabular-nums">{r.participantes}</span> {r.participantes === 1 ? 'resultado' : 'resultados'}
              </p>
              <ul className="flex flex-col gap-2 text-sm">
                <Fila titulo="Seleccionados" valor={r.seleccionados} />
                <Fila titulo="Finalistas no seleccionados" valor={r.finalistas_no_seleccionados} nota={r.por_cupos > 0 ? `Incluye ${r.por_cupos} sin decisión por falta de cupo.` : undefined} />
                <Fila titulo="Participantes que no llegaron a finalistas" valor={r.no_finalistas} nota="Verán «No seleccionado»; no se les crea ninguna decisión interna." />
              </ul>
              <p className={`text-xs ${CLASE_TEXTO_SUAVE}`}>
                Cupos ocupados: <span className="tabular-nums">{r.cupos.cupos_ocupados}</span> de <span className="tabular-nums">{r.cupos.vacantes_totales}</span>. No hace falta ocuparlos todos.
              </p>
            </div>

            {datos.requiere_confirmacion && (
              <div className={`${CLASE_CAJA_SUAVE} flex flex-col gap-2 border-l-4 border-l-sena-cielo p-3 dark:border-l-sena-borde`}>
                <p className={`text-sm font-semibold ${CLASE_TEXTO_FUERTE}`}>
                  {r.por_cupos} {r.por_cupos === 1 ? 'finalista sin decisión' : 'finalistas sin decisión'}, sin cupos disponibles
                </p>
                <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>
                  Los cupos están ocupados, así que al publicar quedarán como «No seleccionado» y su decisión se registrará con este motivo:
                  «{datos.motivo_por_cupos}» Nadie se selecciona automáticamente.
                </p>
                <label className={`flex min-h-11 cursor-pointer items-start gap-3 text-sm ${CLASE_TEXTO_FUERTE}`}>
                  <input type="checkbox" checked={confirmado} disabled={enviando} onChange={(e) => setConfirmado(e.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-sena-oscuro" />
                  Entiendo y confirmo que quedarán como «No seleccionado».
                </label>
              </div>
            )}

            {datos.bloqueos.length > 0 && (
              <div className="flex flex-col gap-3" role="alert">
                <MensajeAviso>No se puede publicar todavía. Resuelve lo siguiente:</MensajeAviso>
                <ul className="flex flex-col gap-3 text-sm">
                  {datos.bloqueos.map((b) => (
                    <li key={b.codigo} className={CLASE_TEXTO_FUERTE}>
                      <span className="font-semibold">{b.mensaje}</span>
                      {b.codigo === 'evaluacion_pendiente' && b.afectados.some((a) => a.motivo) && (
                        <ul className="mt-1 flex flex-col gap-1.5">
                          {agruparMotivos(b.afectados).map((g) => (
                            <li key={g.clave} className={`${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_SUAVE}`}>
                              <span className={`font-medium ${CLASE_TEXTO_FUERTE}`}>{g.titulo ?? 'Sin más detalle'}: </span>
                              {g.nombres.join(', ')}
                              {g.accion && <span className="block">{g.accion}</span>}
                            </li>
                          ))}
                          {b.cantidad > b.afectados.length && <li className={CLASE_TEXTO_SUAVE}>y {b.cantidad - b.afectados.length} más</li>}
                        </ul>
                      )}
                      {b.cantidad > 0 && !(b.codigo === 'evaluacion_pendiente' && b.afectados.some((a) => a.motivo)) && (
                        <span className={`mt-1 block ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_SUAVE}`}>
                          {b.afectados.map((a) => a.nombre ?? `Postulación ${a.id}`).join(', ')}
                          {b.cantidad > b.afectados.length && ` y ${b.cantidad - b.afectados.length} más`}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {datos.limitaciones.map((l) => (
              <p key={l} className={`text-sm ${CLASE_TEXTO_SUAVE}`}>{l}</p>
            ))}
          </>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Boton variante="contorno" tamano="tactil" onClick={onCerrar} disabled={enviando}>
            Cancelar
          </Boton>
          <Boton tamano="tactil" onClick={confirmar} ocupado={enviando} disabled={!datos?.puede_publicar || (datos.requiere_confirmacion && !confirmado) || enviando}>
            {enviando ? 'Publicando…' : 'Publicar resultados'}
          </Boton>
        </div>
      </div>
    </Dialogo>
  )
}
