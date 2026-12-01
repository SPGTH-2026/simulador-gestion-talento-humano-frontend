import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import FiltrosUsuarios from './FiltrosUsuarios'

afterEach(cleanup)

const base = {
  fichas: [{ id: 1, codigo: '3173334', nombre_programa: 'ADSO' }],
  rolesPermitidos: [{ valor: 'aspirante', etiqueta: 'Aspirante' }],
  filtroFicha: '', filtroRol: '', hayFiltros: false, limpiarFiltros: vi.fn(),
  setFiltroFicha: vi.fn(), setFiltroRol: vi.fn(), setPagina: vi.fn(), setTermino: vi.fn(), termino: '',
}

describe('FiltrosUsuarios', () => {
  it('el botón «Filtros» despliega el panel y cuenta los filtros aplicados', () => {
    render(<FiltrosUsuarios ctx={{ ...base, filtroRol: 'aspirante', hayFiltros: true }} />)
    const boton = screen.getByRole('button', { name: /Filtros/ })

    expect(boton.getAttribute('aria-expanded')).toBe('false')
    expect(boton.textContent).toContain('1')
    fireEvent.click(boton)
    expect(boton.getAttribute('aria-expanded')).toBe('true')
  })

  it('cada chip quita su filtro y vuelve a la primera página', () => {
    const ctx = { ...base, filtroRol: 'aspirante', filtroFicha: '1', hayFiltros: true }
    render(<FiltrosUsuarios ctx={ctx} />)

    fireEvent.click(screen.getByRole('button', { name: 'Quitar el filtro Rol: Aspirante' }))
    expect(ctx.setFiltroRol).toHaveBeenCalledWith('')
    fireEvent.click(screen.getByRole('button', { name: 'Quitar el filtro Ficha 3173334' }))
    expect(ctx.setFiltroFicha).toHaveBeenCalledWith('')
    expect(ctx.setPagina).toHaveBeenCalledWith(1)
  })
})
