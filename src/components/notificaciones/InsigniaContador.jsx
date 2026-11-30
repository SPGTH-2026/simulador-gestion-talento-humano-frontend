import { useState } from 'react'

// Contador de la campana con animación de aparición y de desaparición. Al llegar a 0 el contador no se quita de golpe: queda
// montado hasta que termina su animación de salida (onAnimationEnd) y mientras tanto conserva el último número, para que no
// parpadee un «0». Con movimiento reducido la animación dura 1 ms (ver index.css): el evento sigue llegando y se desmonta igual.
// Es decorativo (aria-hidden): quien lo dice a los lectores de pantalla es el nombre del botón («Notificaciones, 3 sin leer»).
export default function InsigniaContador({ cantidad }) {
  const [montada, setMontada] = useState(cantidad > 0)
  // Último número no nulo: es el que se ve mientras sale. Se ajusta al renderizar (sin refs ni efectos).
  const [ultimo, setUltimo] = useState(cantidad)
  if (cantidad > 0) {
    if (cantidad !== ultimo) setUltimo(cantidad)
    if (!montada) setMontada(true)
  }
  if (!montada) return null

  const saliendo = cantidad === 0
  const valor = cantidad > 0 ? cantidad : ultimo
  return (
    <span
      aria-hidden="true"
      data-saliendo={saliendo || undefined}
      onAnimationEnd={() => saliendo && setMontada(false)}
      className={`${saliendo ? 'insignia-sale' : 'insignia-entra'} absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-semibold leading-5 text-white tabular-nums`}
    >
      {valor > 99 ? '99+' : valor}
    </span>
  )
}
