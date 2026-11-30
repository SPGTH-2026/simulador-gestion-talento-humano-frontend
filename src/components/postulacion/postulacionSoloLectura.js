// ¿La postulación propia ya no se puede editar ni corregir? (enviada, o con la convocatoria sin publicar o cerrada). Entonces la
// pantalla es de consulta. Un borrador o una retirada con la ventana abierta sí se editan; con una corrección vigente se sigue
// mostrando el panel. `panel` es el estado de usePanelDocumentosPostulacion.
export function postulacionSoloLectura(panel) {
  if (!panel?.vista?.postulacion?.id) return false
  return !panel.editable && !panel.editableDatos && !panel.correccionVigente
}
