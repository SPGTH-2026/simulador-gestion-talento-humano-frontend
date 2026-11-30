import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import AyudaRequisitos from './AyudaRequisitos'
import { CLASE_CAJA_SUAVE, CLASE_TEXTO_FUERTE } from '../../lib/estilos'
import { SIGUIENTE_PASO, rutaPreseleccion, rutaRanking } from '../../lib/pasosSeleccion'

// «Siguiente paso» del flujo de Selección para UNA convocatoria: una frase y un solo enlace de texto, con la franja azul de los
// avisos de Ranking y Preselección. Los requisitos completos quedan en la ayuda desplegable. Los enlaces conservan la convocatoria y solo se ofrecen
// a quien puede ver Selección (seleccion:ver); sin ese permiso queda el texto. Los enlaces llevan a REVISAR: no afirman que los
// candidatos ya sean elegibles.
export default function PasoSiguienteSeleccion({ convocatoriaId, modo }) {
  const { can } = useAuth()
  const sinActividades = modo === 'sin_actividades'
  const modalidad = sinActividades ? 'sin_actividades' : 'con_actividades'
  const puedeVer = can('seleccion:ver')
  // UN solo paso: sin actividades no hay notas, se sigue en Ranking; con actividades se empieza por los candidatos (Preselección muestra
  // después su propio aviso hacia Ranking, así que aquí no se repite).
  const destino = sinActividades
    ? { to: rutaRanking(convocatoriaId), texto: 'Ir a Ranking y finalistas' }
    : { to: rutaPreseleccion(convocatoriaId), texto: 'Ir a los candidatos' }

  return (
    <section aria-label="Siguiente paso" className={`${CLASE_CAJA_SUAVE} flex flex-col gap-1 border-l-4 border-l-sena-cielo px-3 py-2.5 dark:border-l-sena-borde`}>
      <h3 className={`text-sm font-semibold ${CLASE_TEXTO_FUERTE}`}>Siguiente paso</h3>
      <p className={`text-sm ${CLASE_TEXTO_FUERTE}`}>
        {SIGUIENTE_PASO[modalidad]}{' '}
        {puedeVer && (
          <Link to={destino.to} className="font-semibold underline underline-offset-2">
            {destino.texto}
          </Link>
        )}
      </p>
      <AyudaRequisitos modo={modalidad} />
    </section>
  )
}
