import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import IndiceDocumento from './IndiceDocumento'

beforeEach(() => {
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 5000, configurable: true })
  window.innerHeight = 800
})

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
})

const SECCIONES = [
  { id: 'uno', titulo: 'Primera' },
  { id: 'dos', titulo: 'Segunda' },
  { id: 'tres', titulo: 'Tercera' },
]

// jsdom no maqueta: el borde superior de cada sección se simula con su posición respecto de la ventana.
function montar(tops) {
  cleanup()
  document.querySelectorAll('section').forEach((el) => el.remove())
  render(<IndiceDocumento secciones={SECCIONES} />)
  for (const s of SECCIONES) {
    const el = document.createElement('section')
    el.id = s.id
    el.getBoundingClientRect = () => ({ top: tops[s.id] })
    document.body.appendChild(el)
  }
}

const desplazar = (scrollY = 0) => {
  Object.defineProperty(window, 'scrollY', { value: scrollY, configurable: true })
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}
const activo = () => within(screen.getByRole('navigation', { name: 'En esta página', hidden: true })).queryAllByRole('link', { hidden: true }).filter((a) => a.getAttribute('aria-current') === 'location').map((a) => a.textContent)

describe('índice de «En esta página»', () => {
  it('ilumina la sección que se está leyendo y avisa con aria-current', async () => {
    montar({ uno: -400, dos: 60, tres: 600 })
    desplazar(300)
    expect(activo()).toEqual(['Segunda'])
    montar({ uno: -900, dos: -300, tres: 100 })
    desplazar(900)
    expect(activo()).toEqual(['Tercera'])
  })

  it('arriba de todo marca la primera, y al llegar al final marca la última aunque sea corta', () => {
    montar({ uno: 150, dos: 700, tres: 1300 })
    desplazar(0)
    expect(activo()).toEqual(['Primera'])
    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 2000, configurable: true })
    montar({ uno: -1100, dos: -500, tres: 300 })
    desplazar(1200)
    expect(activo()).toEqual(['Tercera'])
  })

  it('retira sus listeners al desmontar', () => {
    const quitar = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<IndiceDocumento secciones={SECCIONES} />)
    unmount()
    expect(quitar.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(['scroll', 'resize']))
    quitar.mockRestore()
  })
})
