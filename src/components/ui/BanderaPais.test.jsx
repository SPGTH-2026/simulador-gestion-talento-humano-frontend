import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import BanderaPais from './BanderaPais'
import { PAISES_TELEFONO } from '../../lib/camposPersonales'

vi.mock('country-flag-icons/string/3x2', () => ({ AO: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' }))

afterEach(cleanup)

describe('banderas del selector de teléfono', () => {
  it('los países principales tienen su bandera, decorativa y sin emojis', () => {
    const principales = ['CO', 'VE', 'EC', 'PE', 'PA', 'MX', 'CL', 'AR', 'BR', 'US', 'ES']
    PAISES_TELEFONO.filter((p) => principales.includes(p.iso)).forEach((pais) => {
      const { container, unmount } = render(<BanderaPais iso={pais.iso} />)
      const svg = container.querySelector('svg')
      expect(svg, pais.nombre).not.toBeNull()
      expect(svg.getAttribute('aria-hidden')).toBe('true')
      unmount()
    })
    expect(PAISES_TELEFONO.filter((p) => principales.includes(p.iso))).toHaveLength(principales.length)
  })

  it('un país sin bandera no dibuja nada', () => {
    const { container } = render(<BanderaPais iso="ZZ" />)
    expect(container.firstChild).toBeNull()
  })

  it('un país sin dibujo propio muestra su bandera de la librería en cuanto se carga', async () => {
    const { container } = render(<BanderaPais iso="AO" />)
    await waitFor(() => expect(container.querySelector('img[aria-hidden="true"]')).not.toBeNull())
    expect(container.querySelector('img').getAttribute('src')).toContain('data:image/svg+xml')
  })
})
