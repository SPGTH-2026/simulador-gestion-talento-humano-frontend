import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Boton from '../../components/ui/Boton'
import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { MensajeAviso, MensajeError } from '../../components/ui/Mensaje'
import Tarjeta from '../../components/ui/Tarjeta'
import TarjetaCita from '../../components/seleccion/citaciones/TarjetaCita'
import { CLASE_TEXTO_SUAVE } from '../../lib/estilos'
import { useMisCitaciones } from './useMisCitaciones'

// «Tus citaciones» en Mis postulaciones: arriba las próximas (programadas) y debajo, como antecedente, las realizadas (su nota ya se
// registró) y las canceladas (con su motivo), de cualquier convocatoria. No aparece si no hay ninguna. La hora es la de Colombia, igual que
// en todo el sistema, así que no se repite la aclaración. Aquí llevan los avisos de la campana: «?cita=ID» resalta y enfoca esa cita. El ID solo
// se busca entre las citas del propio aspirante (la API no entrega otras), así que uno ajeno o inexistente simplemente no resalta nada.
const LIMITE_ANTERIORES = 2

export default function BloqueCitaciones() {
  const { citas, error, reintentar } = useMisCitaciones()
  const [params] = useSearchParams()
  const citaPedida = Number(params.get('cita')) || null
  const refCita = useRef(null)
  const existe = citaPedida != null && (citas ?? []).some((c) => c.id === citaPedida)
  useEffect(() => {
    if (!existe || !refCita.current) return
    refCita.current.scrollIntoView?.({ block: 'center' })
    refCita.current.focus({ preventScroll: true })
  }, [existe, citaPedida])
  const [verTodas, setVerTodas] = useState(false)
  // El instante se fija al montar (no en cada render): evita resultados inestables y basta, la pantalla se vuelve a abrir con frecuencia.
  const [ahora] = useState(() => Date.now())
  if (error) {
    return (
      <div className="flex flex-col items-start gap-2">
        <MensajeError>No pudimos cargar tus citaciones. {error}</MensajeError>
        <Boton variante="contorno" onClick={reintentar}>Reintentar</Boton>
      </div>
    )
  }
  // Llegó desde un aviso (?cita=ID): mientras se busca se ve una carga, y si esa cita no está entre las propias se dice (no queda cargando).
  if (!citas && citaPedida != null) {
    return (
      <CargaInicial texto="Buscando tu citación…" className="rounded-2xl border border-sena-linea p-4 dark:border-sena-borde/60">
        <Hueco className="h-4 w-1/3" />
        <Hueco className="mt-3 h-20 w-full" />
      </CargaInicial>
    )
  }
  if (!citas) return null
  if (citas.length === 0) {
    return citaPedida != null ? <MensajeAviso>No encontramos esa citación entre las tuyas.</MensajeAviso> : null
  }

  // Una cita «programada» cuya fecha ya pasó no es próxima: va a Anteriores con la etiqueta «Fecha pasada» (en el sistema sigue programada hasta que
  // se registre su nota o se cancele, y si el personal la reprograma vuelve a Próximas).
  const pasada = (c) => c.estado === 'programada' && c.fecha_hora && new Date(c.fecha_hora).getTime() < ahora
  const proximas = citas.filter((c) => c.estado === 'programada' && !pasada(c))
  const anteriores = [...citas.filter(pasada).sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)), ...citas.filter((c) => c.estado !== 'programada')]
  // Las anteriores se acumulan con el tiempo: se ven las 2 más recientes y el resto se despliega (siempre, si el aviso abierto es una de ellas).
  const pedidaOculta = anteriores.findIndex((c) => c.id === citaPedida) >= LIMITE_ANTERIORES
  const sinRecortar = verTodas || pedidaOculta
  const visibles = sinRecortar ? anteriores : anteriores.slice(0, LIMITE_ANTERIORES)

  return (
    <Tarjeta as="section" aria-labelledby="titulo-citaciones" className="flex flex-col gap-3 p-4">
      <h2 id="titulo-citaciones" className="text-base font-semibold text-slate-800 dark:text-sena-texto">Tus citaciones</h2>
      {citaPedida != null && !existe && <MensajeAviso>No encontramos esa citación entre las tuyas. Estas son las que tienes.</MensajeAviso>}
      {proximas.length === 0 && <p className={`text-sm ${CLASE_TEXTO_SUAVE}`}>No tienes citaciones próximas.</p>}
      {proximas.length > 0 && <ListaCitas citas={proximas} citaPedida={citaPedida} refCita={refCita} />}
      {anteriores.length > 0 && (
        <section aria-labelledby="titulo-citaciones-anteriores" className="flex flex-col gap-2">
          <h3 id="titulo-citaciones-anteriores" className={`text-sm font-semibold ${CLASE_TEXTO_SUAVE}`}>Anteriores</h3>
          <ListaCitas citas={visibles} citaPedida={citaPedida} refCita={refCita} marcarPasadas={pasada} />
          {anteriores.length > LIMITE_ANTERIORES && !pedidaOculta && (
            <Boton variante="enlace" className="self-start" aria-expanded={verTodas} onClick={() => setVerTodas((v) => !v)}>
              {verTodas ? 'Ver menos' : `Ver todas (${anteriores.length})`}
            </Boton>
          )}
        </section>
      )}
    </Tarjeta>
  )
}

function ListaCitas({ citas, citaPedida, refCita, marcarPasadas = () => false }) {
  return (
    <ul className="grid gap-3 @min-[40rem]:grid-cols-2">
      {citas.map((cita) => (
        <li
          key={cita.id}
          id={`cita-${cita.id}`}
          ref={cita.id === citaPedida ? refCita : null}
          tabIndex={cita.id === citaPedida ? -1 : undefined}
          aria-label={cita.id === citaPedida ? 'Cita de tu aviso' : undefined}
          className={`min-w-0 rounded-xl ${cita.id === citaPedida ? 'ring-2 ring-sena focus-visible:outline-none' : ''}`.trim()}
        >
          <TarjetaCita cita={cita} titulo={cita.convocatoria} zona={false} vencida={marcarPasadas(cita)} />
        </li>
      ))}
    </ul>
  )
}
