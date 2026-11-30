import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import PublicacionResultados from './PublicacionResultados'
import * as api from '../../api/seleccion'

vi.mock('../../api/seleccion', () => ({ resumenPublicacion: vi.fn(), publicarResultados: vi.fn() }))
vi.mock('../../api/mensajeError', () => ({ mensajeError: (e) => String(e?.message ?? e) }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const resumen = (extra = {}) => ({
  estado_convocatoria: 'en_proceso',
  ya_publicada: false,
  puede_publicar: true,
  resumen: { participantes: 5, seleccionados: 2, finalistas_no_seleccionados: 1, no_finalistas: 2, cupos: { vacantes_totales: 3, cupos_ocupados: 2, cupos_disponibles: 1 } },
  limitaciones: ['Con la convocatoria en proceso se pueden rectificar decisiones.'],
  bloqueos: [],
  ...extra,
})

const abrir = (props = {}) => {
  const onPublicada = vi.fn()
  render(<PublicacionResultados convocatoriaId={7} puedeDecidir publicadosEn={null} onPublicada={onPublicada} {...props} />)
  fireEvent.click(screen.getByRole('button', { name: 'Publicar resultados' }))
  return onPublicada
}

describe('Publicar resultados', () => {
  it('quien no puede decidir no ve la acción', () => {
    render(<PublicacionResultados convocatoriaId={7} puedeDecidir={false} publicadosEn={null} onPublicada={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Publicar resultados' })).toBeNull()
  })

  it('muestra el resumen y las limitaciones antes de confirmar, y publica solo al confirmar', async () => {
    api.resumenPublicacion.mockResolvedValue(resumen())
    api.publicarResultados.mockResolvedValue({ ya_publicada: false, publicados: 5 })
    const onPublicada = abrir()
    expect(await screen.findByText('Seleccionados')).toBeTruthy()
    expect(screen.getByText('Participantes que no llegaron a finalistas')).toBeTruthy()
    expect(screen.getByText(/se pueden rectificar decisiones/)).toBeTruthy()
    expect(api.publicarResultados).not.toHaveBeenCalled()

    const confirmar = screen.getAllByRole('button', { name: 'Publicar resultados' }).at(-1)
    fireEvent.click(confirmar)
    await waitFor(() => expect(onPublicada).toHaveBeenCalledTimes(1))
    expect(await screen.findByText('Resultados publicados: 5 aspirantes avisados.')).toBeTruthy()
    expect(api.publicarResultados).toHaveBeenCalledTimes(1)
  })

  it('con bloqueos explica cuáles y no deja confirmar', async () => {
    api.resumenPublicacion.mockResolvedValue(
      resumen({ puede_publicar: false, bloqueos: [{ codigo: 'decisiones_pendientes', mensaje: 'Hay finalistas sin decisión registrada.', cantidad: 3, afectados: [{ id: 1, nombre: 'Ana Ruiz' }, { id: 2, nombre: 'Luis Gil' }] }] }),
    )
    abrir()
    expect(await screen.findByText('Hay finalistas sin decisión registrada.')).toBeTruthy()
    expect(screen.getByText(/Ana Ruiz, Luis Gil y 1 más/)).toBeTruthy()
    expect(screen.getAllByRole('button', { name: 'Publicar resultados' }).at(-1).disabled).toBe(true)
  })

  it('la evaluación documental pendiente se explica por motivo, con qué hacer', async () => {
    api.resumenPublicacion.mockResolvedValue(
      resumen({
        puede_publicar: false,
        bloqueos: [{
          codigo: 'evaluacion_pendiente',
          mensaje: 'Hay participantes con la evaluación documental pendiente o por revisar.',
          cantidad: 2,
          afectados: [{ id: 1, nombre: 'Ana Ruiz', motivo: 'habilitacion_pendiente' }, { id: 2, nombre: 'Luis Gil', motivo: 'referencia_requerida' }],
        }],
      }),
    )
    abrir()
    expect(await screen.findByText(/Evaluación sin finalizar/)).toBeTruthy()
    expect(screen.getByText(/Referencia documental sin designar/)).toBeTruthy()
    expect(screen.getByText('El evaluador debe finalizar la evaluación documental.')).toBeTruthy()
  })

  it('ya publicados: dice cuándo y no ofrece volver a publicar', () => {
    render(<PublicacionResultados convocatoriaId={7} puedeDecidir publicadosEn="2026-11-29T20:35:00+00:00" onPublicada={() => {}} />)
    expect(screen.getByText(/Publicados el/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Publicar resultados' })).toBeNull()
  })

  it('con cupos agotados pide confirmar los finalistas sin decisión y manda la confirmación', async () => {
    api.resumenPublicacion.mockResolvedValue(
      resumen({ requiere_confirmacion: true, motivo_por_cupos: 'No alcanzó cupo.', resumen: { ...resumen().resumen, por_cupos: 2, finalistas_no_seleccionados: 3 } }),
    )
    api.publicarResultados.mockResolvedValue({ ya_publicada: false, publicados: 5 })
    abrir()
    expect(await screen.findByText(/2 finalistas sin decisión, sin cupos disponibles/)).toBeTruthy()
    expect(screen.getByText(/«No alcanzó cupo\.»/)).toBeTruthy()
    const confirmar = screen.getAllByRole('button', { name: 'Publicar resultados' }).at(-1)
    expect(confirmar.disabled).toBe(true)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(confirmar.disabled).toBe(false)
    fireEvent.click(confirmar)
    await waitFor(() => expect(api.publicarResultados).toHaveBeenCalledWith(7, true))
  })
})
