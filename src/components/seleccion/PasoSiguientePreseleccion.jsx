import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { rankingConvocatoria } from '../../api/seleccion'
import { CLASE_CAJA_SUAVE, CLASE_TEXTO_FUERTE, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { rutaRanking } from '../../lib/pasosSeleccion'

// «Siguiente paso» de Preselección: cuando ya hay candidatos listos, lleva a Ranking. Con TODOS listos dice que la preselección está
// completa; con solo algunos, cuántos faltan (se puede avanzar con los listos). Las cifras son las del Ranking (la misma regla de
// «listo»). Si no se pueden leer o no hay candidatos listos, no muestra nada: nunca afirma que la preselección esté completa sin saberlo.
export default function PasoSiguientePreseleccion({ convocatoriaId }) {
  const { can } = useAuth()
  const [cifras, setCifras] = useState(null)

  useEffect(() => {
    let vigente = true
    // Dentro de una promesa: un fallo al pedirlo (también uno síncrono) se queda en «sin cifras» y no rompe la pantalla de candidatos.
    Promise.resolve()
      .then(() => rankingConvocatoria(convocatoriaId, { page: 1 }))
      .then((res) => vigente && setCifras({ listos: res.meta?.listos ?? 0, faltan: res.meta?.no_listos ?? 0 }))
      .catch(() => vigente && setCifras(null))
    return () => {
      vigente = false
    }
  }, [convocatoriaId])

  if (!cifras || cifras.listos === 0 || !can('seleccion:ver')) return null
  const completa = cifras.faltan === 0
  const s = (n, uno, varios) => (n === 1 ? uno : varios)

  return (
    <section aria-label="Siguiente paso" className={`${CLASE_CAJA_SUAVE} flex flex-col gap-1 border-l-4 border-l-sena-cielo px-3 py-2.5 dark:border-l-sena-borde`}>
      <h3 className={`text-sm font-semibold ${CLASE_TEXTO_FUERTE}`}>{completa ? 'Preselección completa' : 'Siguiente paso: Ranking'}</h3>
      <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>
        {completa
          ? `${cifras.listos} ${s(cifras.listos, 'candidato está listo', 'candidatos están listos')}. Sigue en Ranking para elegir a los finalistas. `
          : `${cifras.listos} ${s(cifras.listos, 'candidato está listo', 'candidatos están listos')} y ${cifras.faltan} ${s(cifras.faltan, 'todavía no lo está', 'todavía no lo están')}. Puedes avanzar a Ranking con los listos. `}
        <Link to={rutaRanking(convocatoriaId)} className={`font-semibold underline underline-offset-2 ${CLASE_TEXTO_FUERTE}`}>
          Ir a Ranking y finalistas
        </Link>
      </p>
    </section>
  )
}
