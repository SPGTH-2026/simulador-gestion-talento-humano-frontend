import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import Paginacion from './Paginacion'
import { paginasVisibles } from '../../lib/paginasVisibles'

afterEach(cleanup)
const montar = (meta, extra = {}) => {
  const onPagina = vi.fn()
  render(<Paginacion meta={meta} singular="usuario" plural="usuarios" etiqueta="Páginas" onPagina={onPagina} {...extra} />)
  return onPagina
}
const numeros = () => within(screen.getByRole('navigation', { name: 'Páginas' })).getAllByRole('button', { name: /^Página \d+$/ }).map((b) => b.textContent)

describe('paginasVisibles', () => {
  it('muestra todas si caben y nunca más de 7 (5 en estrecho), con primera y última siempre', () => {
    expect(paginasVisibles(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(paginasVisibles(1, 100)).toEqual([1, 2, 3, 4, 5, 'fin', 100])
    expect(paginasVisibles(4, 100)).toEqual([1, 2, 3, 4, 5, 'fin', 100])
    expect(paginasVisibles(50, 100)).toEqual([1, 'inicio', 49, 50, 51, 'fin', 100])
    expect(paginasVisibles(97, 100)).toEqual([1, 'inicio', 96, 97, 98, 99, 100])
    expect(paginasVisibles(100, 100)).toEqual([1, 'inicio', 96, 97, 98, 99, 100])
    expect(paginasVisibles(1, 100, 5)).toEqual([1, 2, 3, 'fin', 100])
    expect(paginasVisibles(50, 100, 5)).toEqual([1, 'inicio', 50, 'fin', 100])
    expect(paginasVisibles(100, 100, 5)).toEqual([1, 'inicio', 98, 99, 100])
    for (let p = 1; p <= 1000; p += 37) expect(paginasVisibles(p, 1000).length).toBeLessThanOrEqual(7)
  })
})

describe('Paginación numerada', () => {
  it('cada número lleva directo a su página y la actual se marca con aria-current', () => {
    const onPagina = montar({ current_page: 2, last_page: 4, total: 40 })
    expect(numeros()).toEqual(['1', '2', '3', '4'])
    expect(screen.getByRole('button', { name: 'Página 2' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Página 3' }).getAttribute('aria-current')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Página 4' }))
    expect(onPagina).toHaveBeenLastCalledWith(4)
    fireEvent.click(screen.getByRole('button', { name: 'Página 2' }))
    expect(onPagina).toHaveBeenCalledTimes(1)
  })

  it('Anterior y Siguiente avanzan de una en una y se inactivan en los extremos', () => {
    const onPagina = montar({ current_page: 1, last_page: 3, total: 30 })
    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }))
    expect(onPagina).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(onPagina).toHaveBeenCalledWith(2)
  })

  it('con cientos de páginas muestra pocos controles, primera y última, y no hay campo «Ir a la página»', () => {
    montar({ current_page: 250, last_page: 500, total: 5000 })
    expect(numeros()).toEqual(['1', '249', '250', '251', '500'])
    expect(screen.queryByLabelText('Ir a la página')).toBeNull()
    expect(screen.getAllByText('…').length).toBe(2)
  })

  it('con una sola página solo dice el total, y mientras carga no navega', () => {
    montar({ current_page: 1, last_page: 1, total: 1 })
    expect(screen.getByText('usuario', { exact: false })).toBeTruthy()
    expect(screen.queryByRole('navigation')).toBeNull()
    cleanup()
    const onPagina = montar({ current_page: 1, last_page: 5, total: 50 }, { ocupado: true })
    fireEvent.click(screen.getByRole('button', { name: 'Página 3' }))
    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(onPagina).not.toHaveBeenCalled()
  })

  it('un nombre largo se parte en el resumen sin sacar los controles', () => {
    montar({ current_page: 1, last_page: 3, total: 30 }, { plural: 'candidatos listos para la decisión final de la convocatoria con un nombre larguísimo' })
    expect(screen.getByRole('navigation', { name: 'Páginas' }).querySelector('p').className).toContain('overflow-wrap:anywhere')
  })

  it('mientras llega otra página dice «Cargando…» junto al resumen', () => {
    montar({ current_page: 1, last_page: 3, total: 30 })
    expect(screen.queryByText('Cargando…')).toBeNull()
    cleanup()
    montar({ current_page: 1, last_page: 3, total: 30 }, { ocupado: true })
    expect(screen.getByText('Cargando…')).toBeTruthy()
  })
})
