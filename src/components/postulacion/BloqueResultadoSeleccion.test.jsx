import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BloqueResultadoSeleccion from './BloqueResultadoSeleccion'
import * as api from '../../api/postulaciones'

vi.mock('../../api/postulaciones', () => ({ resultadoSeleccion: vi.fn() }))
vi.mock('../../api/mensajeError', () => ({ mensajeError: (e) => String(e?.message ?? e) }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const montar = (ruta = '/postulaciones/5/documentos') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <BloqueResultadoSeleccion postulacionId={5} />
    </MemoryRouter>,
  )

describe('Resultado de selección del aspirante', () => {
  it('antes de publicar explica que está pendiente y no dice nada del resultado', async () => {
    api.resultadoSeleccion.mockResolvedValue({ aplica: true, publicado: false })
    montar()
    expect(await screen.findByText(/pendiente de publicación/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Resultado de selección de tu postulación' })).toBeTruthy()
    expect(screen.queryByText('Seleccionado')).toBeNull()
    expect(screen.queryByText('No seleccionado')).toBeNull()
  })

  it('publicado muestra el resultado y la fecha y hora de publicación', async () => {
    api.resultadoSeleccion.mockResolvedValue({ aplica: true, publicado: true, resultado: 'seleccionado', publicado_at: '2026-11-29T20:35:00+00:00' })
    montar()
    expect(await screen.findByText('Seleccionado')).toBeTruthy()
    expect(screen.getByText('Resultado publicado el 29/11/2026 15:35.')).toBeTruthy()
  })

  it('«No seleccionado» se presenta igual de claro', async () => {
    api.resultadoSeleccion.mockResolvedValue({ aplica: true, publicado: true, resultado: 'no_seleccionado', publicado_at: '2026-11-29T20:35:00+00:00' })
    montar()
    expect(await screen.findByText('No seleccionado')).toBeTruthy()
  })

  it('no dibuja nada si la postulación no participa (borrador, retirada)', async () => {
    api.resultadoSeleccion.mockResolvedValue({ aplica: false, publicado: false })
    const { container } = montar()
    await waitFor(() => expect(api.resultadoSeleccion).toHaveBeenCalled())
    await waitFor(() => expect(container.querySelector('section')).toBeNull())
  })

  it('si falla muestra un error recuperable, no un resultado', async () => {
    api.resultadoSeleccion.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValue({ aplica: true, publicado: false })
    montar()
    expect(await screen.findByText('Sin conexión')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText(/pendiente de publicación/)).toBeTruthy()
  })

  it('con #resultado-seleccion espera a los datos y deja el foco en el título', async () => {
    let resolver
    api.resultadoSeleccion.mockReturnValue(new Promise((r) => (resolver = r)))
    Element.prototype.scrollIntoView = vi.fn()
    montar('/postulaciones/5/documentos#resultado-seleccion')
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
    resolver({ aplica: true, publicado: true, resultado: 'seleccionado', publicado_at: '2026-11-29T20:35:00+00:00' })
    await screen.findByText('Seleccionado')
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled())
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Resultado de selección de tu postulación' }))
  })
})
