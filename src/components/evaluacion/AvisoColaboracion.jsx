import Mensaje, { MensajeAviso } from '../ui/Mensaje'

// «Ana (Instructor)» · «Ana (Instructor) y Luis (Aprendiz)» · «Ana, Luis y Eva», cada uno con su rol.
function listaDeNombres(personas) {
  const nombres = personas.map((p) => `${p.name} (${p.rol})`)
  if (nombres.length <= 1) return nombres.join('')
  return `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
}

// Cada aspirante tiene una sola evaluación y varias personas pueden tenerla abierta. Este aviso dice quién más la está calificando
// y, cuando esa persona guarda, que sus cambios ya se cargaron en esta pantalla.
export default function AvisoColaboracion({ presentes = [], cambioReciente = false }) {
  if (presentes.length === 0 && !cambioReciente) return null

  return (
    <div className="flex flex-col gap-2">
      {presentes.length > 0 && (
        <MensajeAviso>
          <strong>{listaDeNombres(presentes)}</strong> {presentes.length === 1 ? 'ya está calificando' : 'ya están calificando'} a
          este aspirante. Es la misma evaluación: lo que cambie cada uno le aparece al otro en unos segundos.
        </MensajeAviso>
      )}
      {cambioReciente && (
        <Mensaje tipo="info">
          <strong>Se cargaron cambios que otra persona acaba de guardar.</strong> Lo que tú habías cambiado y no guardaste sigue igual.
        </Mensaje>
      )}
    </div>
  )
}
