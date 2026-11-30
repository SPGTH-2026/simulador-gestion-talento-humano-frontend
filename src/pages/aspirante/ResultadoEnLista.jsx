import { Link } from 'react-router-dom'
import { EtiquetaConIcono } from '../../components/evaluacion/PresentacionEvaluacion'
import Icono from '../../components/ui/Icono'
import { CLASE_ENLACE_TITULO } from '../../lib/estilos'
import { ESTADO_DECISION } from '../../lib/seleccion'

// Resultado de selección ya publicado, en la fila de «Mis postulaciones»: etiqueta y acceso al bloque de la postulación.
export default function ResultadoEnLista({ postulacion, alinear = 'centro' }) {
  const publicado = postulacion.resultado_seleccion
  if (!publicado) return null
  const e = ESTADO_DECISION[publicado.resultado]

  return (
    <div className={`mt-1 flex flex-col ${alinear === 'inicio' ? 'items-start' : 'items-center'} gap-0.5`}>
      <EtiquetaConIcono tono={e.tono} icono={<Icono nombre={e.icono} className="size-3.5" />}>
        Resultado: {e.texto}
      </EtiquetaConIcono>
      <Link to={`/postulaciones/${postulacion.id}/documentos#resultado-seleccion`} className={`text-sm ${CLASE_ENLACE_TITULO}`}>
        Ver resultado
      </Link>
    </div>
  )
}
