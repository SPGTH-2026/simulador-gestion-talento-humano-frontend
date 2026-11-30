import { useState } from 'react'
import Boton from '../ui/Boton'
import { MensajeExito } from '../ui/Mensaje'
import { CLASE_CAJA_SUAVE, CLASE_TEXTO_FUERTE, CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { formatearFechaHoraExacta } from '../../lib/ventanaPostulacion'
import DialogoPublicarResultados from './DialogoPublicarResultados'

// «Resultados para los aspirantes»: estado de la publicación y la acción para publicar. Registrar decisiones NO las publica.
// Solo quien puede decidir ve la acción. Con los resultados publicados, las rectificaciones se avisan a cada aspirante.
export default function PublicacionResultados({ convocatoriaId, publicadosEn, puedeDecidir, onPublicada }) {
  const [abierto, setAbierto] = useState(false)
  const [hecho, setHecho] = useState('')
  const publicado = Boolean(publicadosEn)

  if (!publicado && !puedeDecidir) return null
  return (
    <section aria-labelledby="titulo-publicacion" className={`${CLASE_CAJA_SUAVE} flex flex-col gap-3 p-4 @min-[640px]:flex-row @min-[640px]:items-center @min-[640px]:justify-between`}>
      <div className="min-w-0">
        <h2 id="titulo-publicacion" className={`text-base font-semibold ${CLASE_TEXTO_FUERTE}`}>Resultados para los aspirantes</h2>
        <p className={`mt-1 text-sm ${CLASE_TEXTO_SUAVE}`}>
          {publicado
            ? `Publicados el ${formatearFechaHoraExacta(publicadosEn)}. Si rectificas una decisión, el aspirante recibe un aviso con su nuevo resultado.`
            : 'Las decisiones son internas: los aspirantes no ven nada hasta que publiques los resultados.'}
        </p>
        {hecho && <div className="mt-2"><MensajeExito>{hecho}</MensajeExito></div>}
      </div>
      {!publicado && puedeDecidir && (
        <Boton tamano="tactil" onClick={() => { setHecho(''); setAbierto(true) }} className="shrink-0">
          Publicar resultados
        </Boton>
      )}
      {abierto && (
        <DialogoPublicarResultados
          convocatoriaId={convocatoriaId}
          onCerrar={() => setAbierto(false)}
          onPublicada={(res) => {
            setAbierto(false)
            setHecho(res.ya_publicada ? 'Los resultados ya estaban publicados.' : `Resultados publicados: ${res.publicados} ${res.publicados === 1 ? 'aspirante avisado' : 'aspirantes avisados'}.`)
            onPublicada()
          }}
        />
      )}
    </section>
  )
}
