import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import EsqueletoConvocatoria from './EsqueletoConvocatoria'

afterEach(cleanup)

describe('esqueleto del detalle de convocatoria', () => {
  it('es una sola región anunciada y conserva «Volver» como botón real cuando se sabe a dónde vuelve', () => {
    const onVolver = vi.fn()
    render(<EsqueletoConvocatoria onVolver={onVolver} />)
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByText('Cargando convocatoria…').className).toContain('sr-only')
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }))
    expect(onVolver).toHaveBeenCalledTimes(1)
  })

  it('sin destino aún reserva el lugar de «Volver» sin botón', () => {
    render(<EsqueletoConvocatoria />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('las pestañas solo se reservan para quien las tiene (el aspirante)', () => {
    const { container, rerender } = render(<EsqueletoConvocatoria />)
    const sin = container.querySelectorAll('[aria-hidden="true"]').length
    rerender(<EsqueletoConvocatoria conPestanas />)
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBe(sin + 3)
  })
})
