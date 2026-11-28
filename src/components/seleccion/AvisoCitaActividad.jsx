import { textoCuando } from '../../lib/citaciones'
import { CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import Boton from '../ui/Boton'

// Primero se cita y después se califica: en la tarjeta de una actividad sin nota dice si ya tiene su cita vigente (y cuándo) o, si no,
// que hay que programarla antes, con el botón para ir a Citaciones. Corregir una nota ya registrada no necesita cita.
export default function AvisoCitaActividad({ info, puedeEscribir, onIrACitaciones }) {
  if (!info.activa || info.calificacion) return null
  if (info.cita_vigente) {
    return <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>Cita programada: {textoCuando(info.cita_vigente.fecha, info.cita_vigente.hora, false)}.</p>
  }
  if (!info.requiere_cita) return null
  return (
    <div className="flex flex-col items-start gap-2">
      <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>Para registrar la nota, primero programa la cita de esta actividad.</p>
      {puedeEscribir && onIrACitaciones && (
        <Boton variante="primario" tamano="tactil" onClick={onIrACitaciones}>
          Programar cita
        </Boton>
      )}
    </div>
  )
}
