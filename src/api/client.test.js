import { afterEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { mensajeError } from './mensajeError'

afterEach(() => {
  vi.restoreAllMocks()
  vi.resetModules()
})

describe('tiempos de espera del cliente', () => {
  it('la petición de la cookie CSRF espera lo mismo que el resto (el servidor gratuito puede tardar casi un minuto en despertar)', async () => {
    const crear = vi.spyOn(axios, 'create')
    const { TIEMPO_ESPERA_MS, TIEMPO_ESPERA_CSRF_MS } = await import('./client')
    expect(TIEMPO_ESPERA_CSRF_MS).toBe(60000)
    expect(TIEMPO_ESPERA_MS).toBe(60000)
    const tiempos = crear.mock.calls.map(([opciones]) => opciones.timeout)
    expect(tiempos).toEqual([60000, 60000])
  })

  it('no cambia el resto de la configuración: la sesión sigue viajando en la cookie y el token CSRF lo pone el interceptor', async () => {
    const crear = vi.spyOn(axios, 'create')
    await import('./client')
    const [csrf, api] = crear.mock.calls.map(([opciones]) => opciones)
    expect(csrf.withCredentials).toBe(true)
    expect(api.withCredentials).toBe(true)
    expect(api.xsrfCookieName).toBeNull()
  })
})

describe('mensaje cuando el servidor tarda', () => {
  it('un tiempo agotado se explica como servidor que puede estar despertando', () => {
    expect(mensajeError({ code: 'ECONNABORTED' })).toMatch(/puede estar despertando/)
    expect(mensajeError({ code: 'ETIMEDOUT' })).toMatch(/puede estar despertando/)
  })

  it('sin respuesta y sin tiempo agotado sigue diciendo que no pudo conectarse', () => {
    expect(mensajeError({})).toBe('No pudimos conectarnos. Inténtalo de nuevo en un momento.')
    expect(mensajeError({ code: 'ERR_NETWORK' })).toBe('No pudimos conectarnos. Inténtalo de nuevo en un momento.')
  })
})
