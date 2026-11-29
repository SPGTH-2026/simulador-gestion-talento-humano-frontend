import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Paginacion from './Paginacion'

afterEach(cleanup)
const montar = (meta, extra = {}) => {
  const onPagina = vi.fn()
  render(<Paginacion meta={meta} singular="usuario" plural="usuarios" etiqueta="Páginas" onPagina={onPagina} {...extra} />)
  return onPagina
}
const saltar = (valor) => {
  fireEvent.change(screen.getByLabelText('Ir a la página'), { target: { value: valor } })
  fireEvent.click(screen.getByRole('button', { name: 'Ir' }))
}

describe('Paginación: salto directo', () => {
  it('con tres o más páginas permite escribir el número y saltar', () => {
    const onPagina = montar({ current_page: 1, last_page: 8, total: 80 })
    saltar('5')
    expect(onPagina).toHaveBeenCalledWith(5)
  })

  it('un número fuera de rango va al extremo más cercano y la misma página no pide nada', () => {
    const onPagina = montar({ current_page: 2, last_page: 8, total: 80 })
    saltar('99')
    expect(onPagina).toHaveBeenLastCalledWith(8)
    saltar('0')
    expect(onPagina).toHaveBeenLastCalledWith(1)
    saltar('2')
    expect(onPagina).toHaveBeenCalledTimes(2)
  })

  it('con una o dos páginas no se ofrece, y mientras carga no salta', () => {
    montar({ current_page: 1, last_page: 2, total: 20 })
    expect(screen.queryByLabelText('Ir a la página')).toBeNull()
    cleanup()
    const onPagina = montar({ current_page: 1, last_page: 5, total: 50 }, { ocupado: true })
    saltar('3')
    expect(onPagina).not.toHaveBeenCalled()
  })
})
