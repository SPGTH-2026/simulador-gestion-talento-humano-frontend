import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import InsigniaContador from './InsigniaContador'

afterEach(cleanup)

const insignia = (c) => c.querySelector('span')

describe('contador de la campana', () => {
  it('sin avisos no se dibuja y al llegar uno entra con su animación', () => {
    const { container, rerender } = render(<InsigniaContador cantidad={0} />)
    expect(insignia(container)).toBeNull()
    rerender(<InsigniaContador cantidad={3} />)
    expect(insignia(container).textContent).toBe('3')
    expect(insignia(container).className).toContain('insignia-entra')
  })

  it('al llegar a 0 sale con su animación, conserva el último número y se desmonta al terminar', () => {
    const { container, rerender } = render(<InsigniaContador cantidad={2} />)
    rerender(<InsigniaContador cantidad={0} />)
    expect(insignia(container).className).toContain('insignia-sale')
    expect(insignia(container).textContent).toBe('2')
    // jsdom no declara soporte de animaciones y React escucha el nombre con prefijo: se envían ambos.
    fireEvent(insignia(container), new Event('animationend', { bubbles: true }))
    if (insignia(container)) fireEvent(insignia(container), new Event('webkitAnimationEnd', { bubbles: true }))
    expect(insignia(container)).toBeNull()
  })

  it('si vuelve un aviso durante la salida, regresa sin quedar a medias', () => {
    const { container, rerender } = render(<InsigniaContador cantidad={1} />)
    rerender(<InsigniaContador cantidad={0} />)
    rerender(<InsigniaContador cantidad={4} />)
    expect(insignia(container).className).toContain('insignia-entra')
    expect(insignia(container).textContent).toBe('4')
  })

  it('más de 99 se muestra como 99+', () => {
    const { container } = render(<InsigniaContador cantidad={120} />)
    expect(insignia(container).textContent).toBe('99+')
  })
})
