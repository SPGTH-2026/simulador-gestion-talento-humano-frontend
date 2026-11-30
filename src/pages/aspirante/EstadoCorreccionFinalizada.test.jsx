import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { EstadoCorreccion } from './PiezasMisEvaluaciones'

afterEach(cleanup)

const correccion = { ordinarias_max: 2, ronda_actual: { tipo: 'ordinaria', numero: 1, estado: 'vigente', fecha_limite: '2026-11-30T05:06:00+00:00' } }
const montar = (estado) =>
  render(
    <MemoryRouter>
      <EstadoCorreccion evaluacion={{ estado, postulacion_id: 7, correccion }} onCerrar={() => {}} />
    </MemoryRouter>,
  )

describe('aviso de corrección en «Mis evaluaciones»', () => {
  it('con la evaluación finalizada no se ofrece corregir, aunque la ronda de la postulación siga abierta', () => {
    const { container } = montar('finalizada')
    expect(container.textContent).toBe('')
    expect(screen.queryByRole('link', { name: 'Ir a corregir mis documentos' })).toBeNull()
  })

  it('con la corrección solicitada y la ronda vigente sí lo ofrece', () => {
    montar('correccion_solicitada')
    expect(screen.getByText(/el evaluador pidió corregir/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir a corregir mis documentos' })).toBeTruthy()
  })
})
