import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import FichaDesplegable from './FichaDesplegable'

afterEach(cleanup)

const ficha = {
  id: 3,
  codigo: '3173334',
  nombre_programa: 'ADSO DESARROLLADORES',
  estado: 'activa',
  convocatorias_count: 75,
  usuarios_count: 128,
  creado_por: null,
  puede_gestionar: true,
  instructores: [{ id: 1, name: 'Instructor Demo' }],
}
const acciones = () => ({ esSuperAdmin: true, eliminando: false, ocupado: false, onEditar: vi.fn(), onEliminar: vi.fn(), onInstructores: vi.fn() })
const dibujar = (acc = acciones) => render(<ul><FichaDesplegable ficha={ficha} acciones={acc} /></ul>)

describe('FichaDesplegable', () => {
  it('cerrada muestra solo lo esencial y oculta los datos y las acciones', () => {
    dibujar()
    expect(screen.getByText('Ficha 3173334')).toBeTruthy()
    expect(screen.getByText('Activa')).toBeTruthy()
    expect(screen.getByRole('button', { expanded: false })).toBeTruthy()
    expect(screen.queryByText('Convocatorias')).toBeNull()
    expect(screen.queryByRole('button', { name: /Eliminar la ficha/ })).toBeNull()
  })

  it('al abrirla aparecen los datos y las acciones, y al cerrarla vuelven a ocultarse', () => {
    const acc = acciones()
    dibujar(() => acc)
    fireEvent.click(screen.getByRole('button', { expanded: false }))
    expect(screen.getByText('75')).toBeTruthy()
    expect(screen.getByText('128')).toBeTruthy()
    expect(screen.getByText('Sin registro')).toBeTruthy()
    expect(screen.getByText('Instructor Demo')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar la ficha 3173334' }))
    expect(acc.onEliminar).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Ver menos/ }))
    expect(screen.queryByText('128')).toBeNull()
  })
})
