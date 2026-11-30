import { Link } from 'react-router-dom'
import { IconoX } from '../../components/convocatorias/Iconos'
import { DatosAspirante, EtiquetaConIcono, EtiquetaEvaluacion, Puntaje, Resultado } from '../../components/evaluacion/PresentacionEvaluacion'
import Boton from '../../components/ui/Boton'
import { EsqueletoLista } from '../../components/ui/Esqueleto'
import Dialogo from '../../components/ui/Dialogo'
import Icono from '../../components/ui/Icono'
import Mensaje, { MensajeAviso } from '../../components/ui/Mensaje'
import { CLASE_CAJA_SUAVE, CLASE_TARJETA_PLANA, CLASE_TEXTO_FUERTE, CLASE_TEXTO_PARTIDO, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { ESTADO_DOCUMENTO, claveItem, formatearPeso } from '../../lib/evaluacion'
import { MENSAJES_CERRADOS, nombreRonda, textoPlazo } from '../../lib/correcciones'

// El contrato puede traer el aspirante como texto o como objeto.

// Piezas de Mis evaluaciones: tarjetas, detalle, decisiones y estado de la corrección.
export const datosAspirante = (e) =>
  typeof e.aspirante === 'string' ? { name: e.aspirante } : (e.aspirante ?? { name: '—' })

// El evaluador puede venir como texto o como objeto ({ name, email }).
export const nombreEvaluador = (e) =>
  typeof e.evaluador === 'string' ? e.evaluador : e.evaluador?.name || e.evaluador?.email || null

export function Dato({ etiqueta, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5">
      <dt className={`text-sm ${CLASE_TEXTO_SUAVE}`}>{etiqueta}</dt>
      <dd className={`text-sm font-medium ${CLASE_TEXTO_FUERTE}`}>{children}</dd>
    </div>
  )
}

export function TituloBloque({ children }) {
  return <h3 className={`mb-2 text-sm font-semibold ${CLASE_TEXTO_FUERTE}`}>{children}</h3>
}

export function TarjetaEvaluacion({ evaluacion, onVerDetalle }) {
  return (
    <li className={`${CLASE_TARJETA_PLANA} flex min-w-0 flex-col gap-4 p-4`}>
      <DatosAspirante aspirante={datosAspirante(evaluacion)} tamano="md" />
      <p className={`text-sm font-medium ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_FUERTE}`}>
        {evaluacion.convocatoria?.titulo ?? '—'}
      </p>
      {nombreEvaluador(evaluacion) && (
        <p className={`-mt-2 text-xs ${CLASE_TEXTO_SUAVE}`}>Evaluador: {nombreEvaluador(evaluacion)}</p>
      )}

      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-2 border-t border-sena-linea/70 pt-4 dark:border-sena-borde/50">
        <div>
          <dt className={`mb-1 text-xs font-medium ${CLASE_TEXTO_SUAVE}`}>Puntaje</dt>
          <dd>
            <Puntaje evaluacion={evaluacion} />
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <dt className="sr-only">Evaluación</dt>
          <dd className="flex flex-wrap items-center justify-end gap-2">
            <EtiquetaEvaluacion evaluacion={evaluacion} />
            <Resultado evaluacion={evaluacion} />
          </dd>
        </div>
      </dl>

      <Boton variante="contorno" tamano="tactil" onClick={onVerDetalle} className="mt-auto w-full">
        Ver detalle
      </Boton>
    </li>
  )
}

// Lo que el evaluador decidió sobre un documento. Un «No» pide corregirlo; si el
// aspirante ya lo reemplazó, queda a la espera de que el evaluador lo revise.
export function DecisionDocumento({ decision, reemplazado }) {
  if (decision === true) {
    return (
      <EtiquetaConIcono tono="exito" icono={<Icono nombre="check" className="size-3.5" />}>
        Cumple
      </EtiquetaConIcono>
    )
  }
  if (decision !== false) return null
  return reemplazado ? (
    <EtiquetaConIcono tono="azul" icono={<Icono nombre="reintentar" className="size-3.5" />}>
      Corregido (en revisión)
    </EtiquetaConIcono>
  ) : (
    <EtiquetaConIcono tono="peligro" icono={<IconoX className="size-3.5" />}>
      Corregir
    </EtiquetaConIcono>
  )
}

// Qué puede hacer el aspirante con la corrección de su postulación. El estado de la ronda lo calcula el servidor
// (vigente, respondida, vencida o sin plazo registrado): el botón solo existe cuando de verdad se puede responder, también
// con la convocatoria cerrada, y en los demás casos se explica el motivo con fecha y hora exactas (hora de Colombia).
export function EstadoCorreccion({ evaluacion, onCerrar }) {
  // Una evaluación finalizada ya es el resultado: no se ofrece corregir (la ronda es de la postulación y puede seguir abierta si la
  // evaluación se finalizó antes de que el servidor lo impidiera). Se explica en el aviso de la propia evaluación, no con este botón.
  if (evaluacion.estado === 'finalizada') return null
  const resumen = evaluacion.correccion
  const ronda = resumen?.ronda_actual
  if (!ronda) return null

  // Solicitudes antiguas simultáneas de varios evaluadores: el administrador las revisa antes de convertirlas.
  if (resumen.motivo === 'solape') {
    return (
      <MensajeAviso className="mt-4">
        <strong>En revisión:</strong> tu postulación tiene solicitudes de corrección anteriores que el equipo está revisando.
        Por ahora no se pueden responder desde aquí.
      </MensajeAviso>
    )
  }

  const puedeCorregir = ronda.estado === 'vigente' && Boolean(evaluacion.postulacion_id)
  const titulo = `${nombreRonda(ronda)}${ronda.tipo === 'ordinaria' ? ` de ${resumen.ordinarias_max}` : ''}`

  if (ronda.estado === 'respondida') {
    return (
      <Mensaje tipo="info" className="mt-4">
        <strong>{titulo}:</strong> {MENSAJES_CERRADOS.respondida(ronda)}
      </Mensaje>
    )
  }

  if (!puedeCorregir) {
    return (
      <MensajeAviso className="mt-4">
        <strong>{titulo}:</strong> {(MENSAJES_CERRADOS[ronda.estado] ?? MENSAJES_CERRADOS.sin_plazo)(ronda)}
      </MensajeAviso>
    )
  }

  return (
    <MensajeAviso className="mt-4 flex flex-col items-start gap-2">
      <span>
        <strong>{titulo}:</strong> el evaluador pidió corregir los documentos marcados con «Corregir».
      </span>
      <span className="text-sm font-medium">
        {textoPlazo(ronda)} (hora de Colombia).
      </span>
      <Boton
        as={Link}
        to={`/postulaciones/${evaluacion.postulacion_id}/correcciones`}
        onClick={onCerrar}
        variante="contorno"
        tamano="tactil"
      >
        Ir a corregir mis documentos
      </Boton>
    </MensajeAviso>
  )
}

// Los puntos del checklist de un documento que el evaluador marcó «No cumple». Sin ninguno, no se pinta nada.
function PuntosNoCumplidos({ items = [], perfil, documentoId }) {
  const fallan = items.filter((_, n) => perfil?.[claveItem(documentoId, n)] === false)
  if (fallan.length === 0) return null
  return (
    <div className="w-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
      <p className="font-medium">Puntos que no cumplió:</p>
      <ul className="mt-1 list-disc pl-5">
        {fallan.map((texto) => (
          <li key={texto}>{texto}</li>
        ))}
      </ul>
    </div>
  )
}

export function DetalleEvaluacion({ evaluacion, documentos, estadoDocumentos, onCerrar }) {
  const completada = evaluacion.estado === 'finalizada'
  const actualizados = evaluacion.documentos_actualizados ?? []
  const aspirante = datosAspirante(evaluacion)

  return (
    <Dialogo idTitulo="detalle-titulo" onCerrar={onCerrar} className="max-w-lg p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="detalle-titulo" className={`text-lg font-bold ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_FUERTE}`}>
            {aspirante.name}
          </h2>
          <p className={`text-sm ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_SUAVE}`}>
            {evaluacion.convocatoria?.titulo}
          </p>
          {nombreEvaluador(evaluacion) && (
            <p className={`text-xs ${CLASE_TEXTO_SUAVE}`}>Evaluador: {nombreEvaluador(evaluacion)}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar detalle"
          className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-slate-600 transition-colors hover:bg-sena-hundido hover:text-sena-azul motion-reduce:transition-none dark:text-sena-texto-suave dark:hover:bg-white/10 dark:hover:text-white"
        >
          <IconoX />
        </button>
      </div>

      <dl className="mt-3 divide-y divide-sena-linea/70 dark:divide-sena-borde/50">
        <Dato etiqueta="Evaluación">
          <EtiquetaEvaluacion evaluacion={evaluacion} />
        </Dato>
        <Dato etiqueta="Resultado">
          <Resultado evaluacion={evaluacion} />
        </Dato>
        <Dato etiqueta="Puntaje total">
          <Puntaje evaluacion={evaluacion} />
        </Dato>
        <Dato etiqueta={completada ? 'Cumplimiento' : 'Cumplimiento provisional'}>
          {evaluacion.cumplimiento != null ? `${evaluacion.cumplimiento} %` : '—'}
        </Dato>
        {evaluacion.fecha && <Dato etiqueta="Iniciada el">{evaluacion.fecha}</Dato>}
      </dl>

      <div className="mt-4">
        <TituloBloque>Documentos</TituloBloque>
        {estadoDocumentos === 'cargando' ? (
          <EsqueletoLista texto="Cargando documentos…" filas={2} avatar={false} />
        ) : estadoDocumentos === 'error' ? (
          <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>No se pudieron cargar los documentos.</p>
        ) : documentos.length === 0 ? (
          <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>Esta convocatoria no pide documentos.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {documentos.map((d) => {
              const estado = ESTADO_DOCUMENTO[d.estado] ?? ESTADO_DOCUMENTO.pendiente
              return (
                <li key={d.id ?? d.nombre} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-sm">
                  <span className={`min-w-0 ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_FUERTE}`}>{d.nombre}</span>
                  <span className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1">
                    {d.ponderacion != null && (
                      <span className={`text-xs ${CLASE_TEXTO_SUAVE}`}>Peso {formatearPeso(d.ponderacion)}</span>
                    )}
                    <DecisionDocumento
                      decision={evaluacion.perfil?.[d.id]}
                      reemplazado={actualizados.includes(d.id)}
                    />
                    <EtiquetaConIcono
                      tono={estado.tono}
                      icono={d.estado === 'subido' ? <Icono nombre="check" className="size-3.5" /> : null}
                    >
                      {estado.texto}
                    </EtiquetaConIcono>
                  </span>
                  <PuntosNoCumplidos items={d.items} perfil={evaluacion.perfil} documentoId={d.id} />
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {evaluacion.criterios?.length > 0 && (
        <div className="mt-4">
          <TituloBloque>Criterios</TituloBloque>
          <ul className="flex flex-col gap-1">
            {evaluacion.criterios.map((c) => (
              <li key={c.criterio} className={`flex justify-between gap-3 text-sm ${CLASE_TEXTO_FUERTE}`}>
                <span>{c.criterio}</span>
                <span className="font-medium tabular-nums">{c.puntaje}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {evaluacion.observaciones && (
        <div className="mt-4">
          <TituloBloque>Observaciones</TituloBloque>
          <p className={`${CLASE_CAJA_SUAVE} p-3 text-sm ${CLASE_TEXTO_PARTIDO} ${CLASE_TEXTO_FUERTE}`}>
            {evaluacion.observaciones}
          </p>
        </div>
      )}

      {(evaluacion.estado === 'correccion_solicitada' || evaluacion.correccion?.ronda_actual?.estado === 'vigente') && (
        <EstadoCorreccion evaluacion={evaluacion} onCerrar={onCerrar} />
      )}

      <Boton tamano="tactil" onClick={onCerrar} className="mt-5 w-full">
        Cerrar
      </Boton>
    </Dialogo>
  )
}
