import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import * as api from '../../api/notificaciones'
import { reiniciarAlmacen } from './almacenNotificaciones'
import CampanaNotificaciones from './CampanaNotificaciones'

// Ocultar el ÚLTIMO aviso visible mientras hay una lista pedida antes del cambio: la respuesta antigua no debe reponerlo (antes
// desaparecía, volvía a aparecer y solo varios segundos después quedaba vacío) ni devolver el contador.

vi.mock('../../api/notificaciones', () => ({
  listaNotificaciones: vi.fn(),
  marcarNotificacionLeida: vi.fn(),
  marcarTodasNotificacionesLeidas: vi.fn(),
  ocultarNotificacion: vi.fn(),
  restaurarNotificacion: vi.fn(),
}))

const aviso = (id, extra = {}) => ({ id, tipo: 'citacion', titulo: `Cita ${id}`, mensaje: 'Tienes la entrevista.', url: `/mis-postulaciones?cita=${id}`, leida: false, oculta: false, created_at: '2026-11-20T15:00:00+00:00', ...extra })
const respuesta = (items, noLeidas, ocultas = 0) => ({ data: items, meta: { no_leidas: noLeidas, ocultas, total: items.length } })
const diferida = () => {
  let resolver
  const promesa = new Promise((r) => { resolver = r })
  return { promesa, resolver }
}
const campana = () => screen.getByRole('button', { name: /^Notificaciones/ })
const montar = () => render(<MemoryRouter><CampanaNotificaciones /></MemoryRouter>)

beforeEach(() => {
  vi.clearAllMocks()
})
afterEach(() => {
  reiniciarAlmacen()
  cleanup()
})

describe('Ocultar la última notificación', () => {
  it('una lista pedida antes de ocultar no repone el aviso ni el contador, y queda el estado vacío', async () => {
    api.listaNotificaciones.mockResolvedValueOnce(respuesta([aviso(1)], 1)) // carga inicial de la campana
    const antigua = diferida()
    api.listaNotificaciones.mockReturnValueOnce(antigua.promesa) // la que pide el panel al abrirse, todavía sin responder
    api.listaNotificaciones.mockResolvedValue(respuesta([], 0, 1)) // lo que hay en el servidor después de ocultar
    api.ocultarNotificacion.mockResolvedValue(aviso(1, { oculta: true }))
    montar()
    await waitFor(() => expect(campana().getAttribute('aria-label')).toBe('Notificaciones, 1 sin leer'))

    fireEvent.click(campana())
    const panel = await screen.findByRole('dialog', { name: 'Notificaciones' })
    await within(panel).findByText('Cita 1')
    await act(async () => {
      fireEvent.click(within(panel).getByRole('button', { name: 'Ocultar notificación' }))
    })
    expect(within(panel).queryByText('Cita 1')).toBeNull()

    // Llega tarde la lista anterior al cambio, con el aviso y el contador de antes.
    await act(async () => antigua.resolver(respuesta([aviso(1)], 1)))

    expect(within(panel).queryByText('Cita 1')).toBeNull()
    expect(campana().getAttribute('aria-label')).toBe('Notificaciones')
    expect(await within(panel).findByText(/estás al día/i)).toBeTruthy()
  })

  it('ocultar varias seguidas deja el panel vacío sin repetir peticiones por aviso', async () => {
    api.listaNotificaciones.mockResolvedValueOnce(respuesta([aviso(1), aviso(2)], 2))
    api.listaNotificaciones.mockResolvedValue(respuesta([], 0, 2))
    api.ocultarNotificacion.mockImplementation(async (id) => aviso(id, { oculta: true }))
    montar()
    fireEvent.click(campana())
    const panel = await screen.findByRole('dialog', { name: 'Notificaciones' })
    await within(panel).findByText('Cita 2')

    await act(async () => {
      within(panel).getAllByRole('button', { name: 'Ocultar notificación' }).forEach((b) => fireEvent.click(b))
    })

    await waitFor(() => expect(within(panel).queryByText(/Cita [12]/)).toBeNull())
    expect(api.ocultarNotificacion).toHaveBeenCalledTimes(2)
    expect(campana().getAttribute('aria-label')).toBe('Notificaciones')
    expect(await within(panel).findByText(/estás al día/i)).toBeTruthy()
  })

  it('si ocultar falla, el aviso vuelve con un error comprensible aunque haya una lista en vuelo', async () => {
    api.listaNotificaciones.mockResolvedValueOnce(respuesta([aviso(1)], 1))
    const antigua = diferida()
    api.listaNotificaciones.mockReturnValueOnce(antigua.promesa)
    api.listaNotificaciones.mockResolvedValue(respuesta([aviso(1)], 1))
    api.ocultarNotificacion.mockRejectedValue(new Error('sin red'))
    montar()
    fireEvent.click(campana())
    const panel = await screen.findByRole('dialog', { name: 'Notificaciones' })
    await within(panel).findByText('Cita 1')

    fireEvent.click(within(panel).getByRole('button', { name: 'Ocultar notificación' }))
    expect(await within(panel).findByText(/no pudimos conectarnos/i)).toBeTruthy()
    await act(async () => antigua.resolver(respuesta([aviso(1)], 1)))

    expect(within(panel).getByText('Cita 1')).toBeTruthy()
    expect(campana().getAttribute('aria-label')).toBe('Notificaciones, 1 sin leer')
  })
})
