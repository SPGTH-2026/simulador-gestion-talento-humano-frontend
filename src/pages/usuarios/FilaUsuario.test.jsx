import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import FilaUsuario from './FilaUsuario'

afterEach(cleanup)

const base = { id: 9, name: 'Ana Prueba', email: 'ana@example.com', role: 'aspirante', subrole: null, active: true, ficha: { codigo: '3173334' } }
const dibujar = (u, user = { id: 1 }, acciones = {}) =>
  render(
    <table>
      <tbody>
        <FilaUsuario u={u} user={user} onEditar={acciones.onEditar ?? vi.fn()} onAlternar={acciones.onAlternar ?? vi.fn()} />
      </tbody>
    </table>,
  )

describe('FilaUsuario', () => {
  it('ofrece cambiar el rol y inhabilitar, y cada botón actúa sobre ese usuario', () => {
    const onEditar = vi.fn()
    const onAlternar = vi.fn()
    dibujar(base, { id: 1 }, { onEditar, onAlternar })
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar rol' }))
    fireEvent.click(screen.getByRole('button', { name: 'Inhabilitar' }))
    expect(onEditar).toHaveBeenCalledWith(base)
    expect(onAlternar).toHaveBeenCalledWith(base)
  })

  it('un usuario inactivo se reactiva', () => {
    dibujar({ ...base, active: false })
    expect(screen.getByRole('button', { name: 'Reactivar' })).toBeTruthy()
  })

  it('en la fila propia y en la del super administrador no hay acciones', () => {
    dibujar({ ...base, id: 1 }, { id: 1 })
    expect(screen.getByText('Tu cuenta')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
    cleanup()
    dibujar({ ...base, role: 'super_admin' })
    expect(screen.getByText('Cuenta de super admin')).toBeTruthy()
  })

  it('en angosto, el rol, el estado y la ficha se leen bajo el nombre', () => {
    dibujar(base)
    expect(screen.getAllByText('Aspirante').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Activo').length).toBeGreaterThan(0)
    expect(screen.getByText('Ficha 3173334')).toBeTruthy()
  })
})
