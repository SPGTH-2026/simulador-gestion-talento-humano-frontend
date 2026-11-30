// Por qué un participante tiene la evaluación documental pendiente o por revisar al publicar resultados. El servidor manda el
// código (los mismos del Ranking); aquí solo se pone en palabras qué falta y quién lo resuelve. Un código que no se conoce, o
// ninguno, se agrupa en «sin detalle»: no se deduce un motivo que el servidor no dijo.
const MOTIVOS = {
  habilitacion_pendiente: {
    titulo: 'Evaluación sin finalizar',
    accion: 'El evaluador debe finalizar la evaluación documental.',
  },
  referencia_requerida: {
    titulo: 'Referencia documental sin designar',
    accion: 'Tiene varias evaluaciones: quien tenga permiso para designar la referencia debe hacerlo (Preselección, detalle del candidato).',
  },
  referencia_invalidada: {
    titulo: 'Referencia documental por confirmar',
    accion: 'La referencia quedó invalidada: hay que designarla de nuevo (Preselección, detalle del candidato).',
  },
  revision_documental: {
    titulo: 'Requiere revisión documental',
    accion: 'La revisión la designa un instructor.',
  },
}

// afectados: [{ id, nombre, motivo }] → [{ clave, titulo, accion, nombres }] en el orden de MOTIVOS; los sin detalle van al final.
export function agruparMotivos(afectados) {
  const grupos = new Map()
  for (const a of afectados ?? []) {
    const clave = MOTIVOS[a.motivo] ? a.motivo : 'sin_detalle'
    if (!grupos.has(clave)) grupos.set(clave, [])
    grupos.get(clave).push(a.nombre ?? `Postulación ${a.id}`)
  }
  return [...Object.keys(MOTIVOS), 'sin_detalle']
    .filter((clave) => grupos.has(clave))
    .map((clave) => ({ clave, ...(MOTIVOS[clave] ?? {}), nombres: grupos.get(clave) }))
}
