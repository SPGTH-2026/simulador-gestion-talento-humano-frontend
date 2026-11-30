import { EtiquetaConIcono } from '../../components/evaluacion/PresentacionEvaluacion'
import Icono from '../../components/ui/Icono'
import { ESTADO_DECISION } from '../../lib/seleccion'

// Resultado de selección ya publicado, como etiqueta compacta junto al título de la postulación. Es otra cosa que el «Estado» de la
// postulación y que el «Estado de la convocatoria»: el prefijo «Resultado» y el título lo distinguen. La acción va en «Acciones».
export default function EtiquetaResultado({ resultado }) {
  const e = ESTADO_DECISION[resultado.resultado]
  return (
    <span className="mt-1.5 inline-flex" title="Resultado de selección publicado">
      <EtiquetaConIcono tono={e.tono} icono={<Icono nombre={e.icono} className="size-3.5" />}>
        Resultado: {e.texto}
      </EtiquetaConIcono>
    </span>
  )
}
