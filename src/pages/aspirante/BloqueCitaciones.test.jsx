import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render as renderBase, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../api/citaciones', () => ({ misCitaciones: vi.fn() }))

import { misCitaciones } from '../../api/citaciones'
import BloqueCitaciones from './BloqueCitaciones'

const cita = (extra = {}) => ({
  id: 1, postulacion_id: 3, actividad: 'entrevista', actividad_etiqueta: 'Entrevista', estado: 'programada', fecha: '2030-01-15', hora: '14:30',
  lugar_o_enlace: 'Sala 3', es_enlace: false, indicaciones: null, motivo_cancelacion: null, convocatoria: 'Instructor de ADSO', ...extra,
})

const render = (ui, ruta = '/mis-postulaciones') => renderBase(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>)

beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe('Tus citaciones (aspirante)', () => {
  it('muestra las citas con la convocatoria por nombre, la hora de Colombia y el motivo de las canceladas, sin datos internos', async () => {
    misCitaciones.mockResolvedValue({ data: [cita(), cita({ id: 2, estado: 'cancelada', convocatoria: 'Analista de datos', actividad: 'prueba_tecnica', actividad_etiqueta: 'Prueba técnica', motivo_cancelacion: 'Se suspendió la jornada.' })] })
    render(<BloqueCitaciones />)
    const bloque = await screen.findByRole('region', { name: 'Tus citaciones' })
    expect(within(bloque).getByText('Instructor de ADSO')).toBeTruthy()
    expect(within(bloque).getAllByText(/martes, 15 de enero de 2030, 14:30$/)).toHaveLength(2)
    expect(within(bloque).getByText('Se suspendió la jornada.')).toBeTruthy()
    expect(within(bloque).getByText('Cancelada')).toBeTruthy()
    expect(within(bloque).queryByText(/Historial/)).toBeNull()
    expect(within(bloque).queryByRole('button')).toBeNull()
  })

  it('una cita programada cuya fecha ya pasó va a Anteriores como «Fecha pasada», no a Próximas', async () => {
    misCitaciones.mockResolvedValue({
      data: [
        cita({ id: 1, fecha: '2020-05-04', hora: '09:00', fecha_hora: '2020-05-04T14:00:00+00:00', actividad_etiqueta: 'Prueba técnica' }),
        cita({ id: 2, fecha: '2030-01-15', hora: '14:30', fecha_hora: '2030-01-15T19:30:00+00:00' }),
      ],
    })
    render(<BloqueCitaciones />)
    const bloque = await screen.findByRole('region', { name: 'Tus citaciones' })
    const anteriores = within(bloque).getByRole('region', { name: 'Anteriores' })
    expect(within(anteriores).getByText('Fecha pasada')).toBeTruthy()
    expect(within(anteriores).getByText('Prueba técnica')).toBeTruthy()
    expect(within(bloque).queryByText('No tienes citaciones próximas.')).toBeNull()
    expect(within(bloque).getAllByText('Programada')).toHaveLength(1)
  })

  it('si la única programada ya pasó, dice que no hay citaciones próximas', async () => {
    misCitaciones.mockResolvedValue({ data: [cita({ fecha: '2020-05-04', hora: '09:00', fecha_hora: '2020-05-04T14:00:00+00:00' })] })
    render(<BloqueCitaciones />)
    expect(await screen.findByText('No tienes citaciones próximas.')).toBeTruthy()
    expect(screen.getByText('Fecha pasada')).toBeTruthy()
  })

  it('sin citas no muestra nada', async () => {
    misCitaciones.mockResolvedValue({ data: [] })
    const { container } = render(<BloqueCitaciones />)
    await vi.waitFor(() => expect(misCitaciones).toHaveBeenCalled())
    expect(container.textContent).toBe('')
  })

  it('un fallo se explica y se puede reintentar', async () => {
    misCitaciones.mockRejectedValueOnce({ response: { status: 500, data: { message: 'Falló' }, headers: {} } })
    misCitaciones.mockResolvedValueOnce({ data: [cita()] })
    render(<BloqueCitaciones />)
    expect(await screen.findByText(/No pudimos cargar tus citaciones/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('region', { name: 'Tus citaciones' })).toBeTruthy()
  })

  it('el enlace del aviso (?cita=ID) resalta y enfoca esa cita; un ID ajeno o inexistente no resalta nada', async () => {
    misCitaciones.mockResolvedValue({ data: [cita(), cita({ id: 2, convocatoria: 'Analista de datos', actividad: 'prueba_tecnica', actividad_etiqueta: 'Prueba técnica' })] })
    render(<BloqueCitaciones />, '/mis-postulaciones?cita=2')
    const resaltada = await screen.findByLabelText('Cita de tu aviso')
    expect(within(resaltada).getByText('Analista de datos')).toBeTruthy()
    await vi.waitFor(() => expect(document.activeElement).toBe(resaltada))
    expect(screen.getAllByLabelText('Cita de tu aviso')).toHaveLength(1)
    cleanup()
    render(<BloqueCitaciones />, '/mis-postulaciones?cita=999')
    await screen.findByRole('region', { name: 'Tus citaciones' })
    expect(screen.queryByLabelText('Cita de tu aviso')).toBeNull()
  })

  it('una cita realizada sale de las próximas y queda como antecedente, también si se abre desde un aviso antiguo', async () => {
    misCitaciones.mockResolvedValue({ data: [cita({ id: 4, estado: 'realizada' })] })
    render(<BloqueCitaciones />, '/mis-postulaciones?cita=4')
    const bloque = await screen.findByRole('region', { name: 'Tus citaciones' })
    expect(within(bloque).getByText('No tienes citaciones próximas.')).toBeTruthy()
    const anteriores = within(bloque).getByRole('region', { name: 'Anteriores' })
    expect(within(anteriores).getByText('Realizada')).toBeTruthy()
    expect(within(anteriores).getByLabelText('Cita de tu aviso')).toBeTruthy()
    expect(within(bloque).queryByText('Programada')).toBeNull()
    expect(within(bloque).queryByText(/son de Colombia/)).toBeNull()
  })

  it('de las anteriores muestra las 2 más recientes y «Ver todas» despliega el resto', async () => {
    const viejas = [1, 2, 3, 4].map((n) => cita({ id: n, estado: 'realizada', convocatoria: `Convocatoria ${n}` }))
    misCitaciones.mockResolvedValue({ data: viejas })
    render(<BloqueCitaciones />)
    const bloque = await screen.findByRole('region', { name: 'Tus citaciones' })
    expect(within(bloque).getAllByRole('article')).toHaveLength(2)
    fireEvent.click(within(bloque).getByRole('button', { name: 'Ver todas (4)' }))
    expect(within(bloque).getAllByRole('article')).toHaveLength(4)
    fireEvent.click(within(bloque).getByRole('button', { name: 'Ver menos' }))
    expect(within(bloque).getAllByRole('article')).toHaveLength(2)
  })

  it('si el aviso abre una anterior que estaba recortada, se despliegan todas para mostrarla', async () => {
    misCitaciones.mockResolvedValue({ data: [1, 2, 3].map((n) => cita({ id: n, estado: 'realizada' })) })
    render(<BloqueCitaciones />, '/mis-postulaciones?cita=3')
    const bloque = await screen.findByRole('region', { name: 'Tus citaciones' })
    expect(within(bloque).getAllByRole('article')).toHaveLength(3)
    expect(within(bloque).getByLabelText('Cita de tu aviso')).toBeTruthy()
  })
})
