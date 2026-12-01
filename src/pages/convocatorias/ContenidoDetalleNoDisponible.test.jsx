import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

afterEach(cleanup)

const detalleConvocatoria = vi.fn()
const listaMisPostulaciones = vi.fn()
vi.mock('../../api/convocatorias', () => ({ detalleConvocatoria: (...a) => detalleConvocatoria(...a) }))
vi.mock('../../api/postulaciones', () => ({ listaMisPostulaciones: (...a) => listaMisPostulaciones(...a) }))
vi.mock('../../hooks/useConfirmacion', () => ({ useConfirmacion: () => vi.fn() }))
vi.mock('../../auth/useAuth', () => ({ useAuth: () => ({ user: { id: 7, role: 'aspirante' }, can: () => false }) }))

import ContenidoDetalle from './ContenidoDetalle'

const montar = () => render(<MemoryRouter><ContenidoDetalle id="104" /></MemoryRouter>)

describe('Detalle de convocatoria no disponible', () => {
  it('si no existe para el aspirante, lo dice y no ofrece reintentar (no cambiaría nada), pero sí volver', async () => {
    detalleConvocatoria.mockRejectedValue({ response: { status: 404 } })
    listaMisPostulaciones.mockResolvedValue({ data: [] })
    montar()
    expect(await screen.findByText('Esta convocatoria no está disponible para consulta.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Volver' })).toBeTruthy()
  })

  it('un fallo de red sí permite reintentar', async () => {
    detalleConvocatoria.mockRejectedValue({ request: {}, message: 'Network Error' })
    montar()
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeTruthy()
  })
})
