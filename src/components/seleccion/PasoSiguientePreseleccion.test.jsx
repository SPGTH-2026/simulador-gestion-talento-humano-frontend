import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PasoSiguientePreseleccion from './PasoSiguientePreseleccion'
import * as api from '../../api/seleccion'

vi.mock('../../api/seleccion', () => ({ rankingConvocatoria: vi.fn() }))
vi.mock('../../auth/useAuth', () => ({ useAuth: () => ({ can: (p) => p === 'seleccion:ver' }) }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const montar = () =>
  render(
    <MemoryRouter>
      <PasoSiguientePreseleccion convocatoriaId={7} />
    </MemoryRouter>,
  )

describe('siguiente paso de Preselección', () => {
  it('con todos los candidatos listos dice que está completa y lleva a Ranking', async () => {
    api.rankingConvocatoria.mockResolvedValue({ meta: { listos: 3, no_listos: 0 } })
    montar()
    expect(await screen.findByText('Preselección completa')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir a Ranking y finalistas' }).getAttribute('href')).toBe('/seleccion?convocatoria=7&pestana=ranking')
  })

  it('con algunos listos no la da por completa y dice cuántos faltan', async () => {
    api.rankingConvocatoria.mockResolvedValue({ meta: { listos: 1, no_listos: 2 } })
    montar()
    expect(await screen.findByText('Siguiente paso: Ranking')).toBeTruthy()
    expect(screen.getByText(/1 candidato está listo y 2 todavía no lo están/)).toBeTruthy()
    expect(screen.queryByText('Preselección completa')).toBeNull()
  })

  it('sin candidatos listos, o si no se pueden leer las cifras, no muestra nada', async () => {
    api.rankingConvocatoria.mockResolvedValue({ meta: { listos: 0, no_listos: 4 } })
    const { container } = montar()
    await vi.waitFor(() => expect(api.rankingConvocatoria).toHaveBeenCalled())
    expect(container.querySelector('section')).toBeNull()
    cleanup()
    api.rankingConvocatoria.mockRejectedValue(new Error('x'))
    const otro = montar()
    await vi.waitFor(() => expect(api.rankingConvocatoria).toHaveBeenCalledTimes(2))
    expect(otro.container.querySelector('section')).toBeNull()
  })
})
