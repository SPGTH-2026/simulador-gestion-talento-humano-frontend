import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import * as api from '../../api/notificaciones'
import { marcarLeida, marcarTodasLeidas, reiniciarAlmacen, refrescarNotificaciones, useAlmacenNotificaciones } from './almacenNotificaciones'

vi.mock('../../api/notificaciones', () => ({
  listaNotificaciones: vi.fn(),
  marcarNotificacionLeida: vi.fn(),
  marcarTodasNotificacionesLeidas: vi.fn(),
  ocultarNotificacion: vi.fn(),
  restaurarNotificacion: vi.fn(),
}))

const aviso = (id) => ({ id, tipo: 'citacion', titulo: `Cita ${id}`, mensaje: 'x', url: null, leida: false, oculta: false, created_at: '2026-11-20T15:00:00+00:00' })
const diferida = () => {
  let resolver
  let rechazar
  const promesa = new Promise((res, rej) => {
    resolver = res
    rechazar = rej
  })
  return { promesa, resolver, rechazar }
}

let hook
const almacenActual = () => hook.result.current

beforeEach(async () => {
  vi.clearAllMocks()
  hook = renderHook(() => useAlmacenNotificaciones())
  api.listaNotificaciones.mockResolvedValue({ data: [aviso(1), aviso(2)], meta: { no_leidas: 2, ocultas: 0, total: 2 } })
  await act(async () => {
    await refrescarNotificaciones()
  })
})
afterEach(() => {
  reiniciarAlmacen()
  cleanup()
})

describe('leer avisos es inmediato', () => {
  it('«Marcar como leída» cambia el aviso y el contador antes de que responda el servidor', async () => {
    const lenta = diferida()
    api.marcarNotificacionLeida.mockReturnValue(lenta.promesa)
    let hecho
    act(() => {
      hecho = marcarLeida(aviso(1))
    })

    expect(almacenActual().noLeidas).toBe(1)
    expect(almacenActual().items.find((n) => n.id === 1).leida).toBe(true)
    await act(async () => {
      lenta.resolver({ ...aviso(1), leida: true })
      await hecho
    })
    expect(almacenActual().noLeidas).toBe(1)
  })

  it('si el servidor falla, se deshace exactamente y se lanza el error', async () => {
    const lenta = diferida()
    api.marcarNotificacionLeida.mockReturnValue(lenta.promesa)
    let hecho
    act(() => {
      hecho = marcarLeida(aviso(1))
    })
    expect(almacenActual().noLeidas).toBe(1)
    await act(async () => {
      lenta.rechazar(new Error('Sin conexión'))
      await expect(hecho).rejects.toThrow('Sin conexión')
    })
    expect(almacenActual().noLeidas).toBe(2)
    expect(almacenActual().items.find((n) => n.id === 1).leida).toBe(false)
  })

  it('«Marcar todas como leídas» deja el contador en 0 al instante y se deshace si falla', async () => {
    const lenta = diferida()
    api.marcarTodasNotificacionesLeidas.mockReturnValue(lenta.promesa)
    let hecho
    act(() => {
      hecho = marcarTodasLeidas()
    })
    expect(almacenActual().noLeidas).toBe(0)
    expect(almacenActual().items.every((n) => n.leida)).toBe(true)
    await act(async () => {
      lenta.rechazar(new Error('Sin conexión'))
      await expect(hecho).rejects.toThrow('Sin conexión')
    })
    expect(almacenActual().noLeidas).toBe(2)
  })
})
