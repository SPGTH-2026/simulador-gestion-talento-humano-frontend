import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import BanderaPais from './BanderaPais'
import { PAISES_TELEFONO } from '../../lib/camposPersonales'

afterEach(cleanup)

describe('banderas del selector de teléfono', () => {
  it('cada país del selector tiene su bandera, decorativa y sin emojis', () => {
    PAISES_TELEFONO.forEach((pais) => {
      const { container, unmount } = render(<BanderaPais iso={pais.iso} />)
      const svg = container.querySelector('svg')
      expect(svg, pais.nombre).not.toBeNull()
      expect(svg.getAttribute('aria-hidden')).toBe('true')
      unmount()
    })
  })

  it('un país sin bandera no dibuja nada', () => {
    const { container } = render(<BanderaPais iso="ZZ" />)
    expect(container.firstChild).toBeNull()
  })
})
