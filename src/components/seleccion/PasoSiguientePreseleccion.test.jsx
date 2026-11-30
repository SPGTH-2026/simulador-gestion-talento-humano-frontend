import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PasoSiguientePreseleccion from './PasoSiguientePreseleccion'

vi.mock('../../auth/useAuth', () => ({ useAuth: () => ({ can: (p) => p === 'seleccion:ver' }) }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const montar = (meta) =>
  render(
    <MemoryRouter>
      <PasoSiguientePreseleccion convocatoriaId={7} meta={meta} />
    </MemoryRouter>,
  )

describe('siguiente paso de Preselección', () => {
  it('con todos los candidatos listos dice que está completa y lleva a Ranking', () => {
    montar({ listos: 3, no_listos: 0 })
    expect(screen.getByText('Preselección completa')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir a Ranking y finalistas' }).getAttribute('href')).toBe('/seleccion?convocatoria=7&pestana=ranking')
  })

  it('con algunos listos no la da por completa y dice cuántos faltan', () => {
    montar({ listos: 1, no_listos: 2 })
    expect(screen.getByText('Siguiente paso: Ranking')).toBeTruthy()
    expect(screen.getByText(/1 candidato está listo y 2 todavía no lo están/)).toBeTruthy()
    expect(screen.queryByText('Preselección completa')).toBeNull()
  })

  it('sin candidatos listos o sin cifras no muestra nada', () => {
    const { container, unmount } = montar({ listos: 0, no_listos: 4 })
    expect(container.querySelector('section')).toBeNull()
    unmount()
    expect(montar(undefined).container.querySelector('section')).toBeNull()
  })
})
