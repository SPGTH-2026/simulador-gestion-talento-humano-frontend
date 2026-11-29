import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { TarjetaActividad } from './PiezasCalificaciones'

// Primero se cita y después se califica: sin cita vigente la tarjeta no ofrece «Registrar nota» sino «Programar cita»; con cita, sí; y
// una nota ya registrada (también histórica, sin cita) se puede corregir.
afterEach(cleanup)

const actividad = { id: 'entrevista', etiqueta: 'Entrevista' }
const base = { activa: true, peso: 50, estado: 'pendiente', calificacion: null, cita_vigente: null, requiere_cita: true }
const montar = (info, extra = {}) =>
  render(
    <ul>
      <TarjetaActividad actividad={actividad} info={{ ...base, ...info }} puedeEscribir editando={false} algunaEditando={false} onEditar={vi.fn()} onCerrar={vi.fn()} onGuardar={vi.fn()} {...extra} />
    </ul>,
  )

describe('Calificación y cita de la actividad', () => {
  it('sin cita explica qué falta y lleva a programarla, sin ofrecer registrar la nota', () => {
    const onIrACitaciones = vi.fn()
    montar({}, { onIrACitaciones })
    expect(screen.getByText(/primero programa la cita de esta actividad/i)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Registrar nota' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Programar cita' }))
    expect(onIrACitaciones).toHaveBeenCalledTimes(1)
  })

  it('con su cita vigente muestra cuándo es y deja registrar la nota', () => {
    montar({ requiere_cita: false, cita_vigente: { id: 9, fecha: '2030-01-15', hora: '14:30' } })
    expect(screen.getByText(/cita programada: martes, 15 de enero de 2030, 14:30/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Registrar nota' })).toBeTruthy()
  })

  it('una nota ya registrada se corrige sin pedir cita', () => {
    montar({ estado: 'registrada', requiere_cita: false, calificacion: { nota: '7.00', fecha_realizacion: '2026-11-20', registrada_por: 'Sel', correcciones: [] } })
    expect(screen.queryByText(/primero programa la cita/i)).toBeNull()
    expect(screen.getByRole('button', { name: 'Corregir nota' })).toBeTruthy()
  })
})
