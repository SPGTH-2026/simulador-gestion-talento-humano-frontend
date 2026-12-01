import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'

// El buscador por nombre de Selección: la lista pide al servidor con ?q= tras una pausa, vuelve a la primera página y dice cuando no hay coincidencias.
vi.mock('../../api/seleccion', () => ({ listaConvocatoriasSeleccion: vi.fn() }))

import { listaConvocatoriasSeleccion } from '../../api/seleccion'
import ListaConvocatorias from './ListaConvocatorias'

const fila = (id, nombre) => ({ id, nombre, codigo: `C-${id}`, vacantes: 1, estado: { codigo: 'en_proceso', nombre: 'En proceso' }, candidatos: 2 })
const pagina = (data) => ({ data, meta: { current_page: 1, last_page: 1, per_page: 20, total: data.length } })
const montar = () => render(<ListaConvocatorias seleccionadaId="" onElegir={() => {}} filtroEstado="" onFiltroEstado={() => {}} />)

beforeEach(() => {
  vi.useFakeTimers()
  Element.prototype.scrollIntoView = vi.fn()
  listaConvocatoriasSeleccion.mockResolvedValue(pagina([fila(1, 'Analista de nómina')]))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

const escribir = async (texto) => {
  fireEvent.change(screen.getByRole('searchbox', { name: /buscar convocatoria/i }), { target: { value: texto } })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(400)
  })
}

describe('buscador de convocatorias de Selección', () => {
  it('tiene etiqueta visible y espera una pausa antes de pedir al servidor, sin repetir la misma búsqueda', async () => {
    montar()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400)
    })
    expect(listaConvocatoriasSeleccion).toHaveBeenLastCalledWith({ page: 1 })
    const llamadas = listaConvocatoriasSeleccion.mock.calls.length

    fireEvent.change(screen.getByRole('searchbox', { name: /buscar convocatoria/i }), { target: { value: 'nóm' } })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(listaConvocatoriasSeleccion).toHaveBeenCalledTimes(llamadas)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(400)
    })
    expect(listaConvocatoriasSeleccion).toHaveBeenLastCalledWith({ page: 1, q: 'nóm' })
    const trasBuscar = listaConvocatoriasSeleccion.mock.calls.length
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })
    expect(listaConvocatoriasSeleccion).toHaveBeenCalledTimes(trasBuscar)
  })

  it('un término de solo espacios no filtra', async () => {
    montar()
    await escribir('   ')
    expect(listaConvocatoriasSeleccion).toHaveBeenLastCalledWith({ page: 1 })
  })

  it('sin coincidencias lo dice y ofrece borrar la búsqueda', async () => {
    listaConvocatoriasSeleccion.mockResolvedValueOnce(pagina([fila(1, 'Analista')]))
    montar()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400)
    })
    listaConvocatoriasSeleccion.mockResolvedValue(pagina([]))
    await escribir('zzz')
    expect(screen.getByText('Ninguna convocatoria coincide con la búsqueda')).toBeTruthy()
    expect(screen.getByText(/borra la búsqueda/)).toBeTruthy()
  })
})
