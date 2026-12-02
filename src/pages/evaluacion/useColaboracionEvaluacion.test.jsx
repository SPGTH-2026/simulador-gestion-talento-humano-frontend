import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'

vi.mock('../../api/evaluaciones', () => ({ latidoColaboracion: vi.fn() }))

import { latidoColaboracion } from '../../api/evaluaciones'
import { INTERVALO_COLABORACION_MS, useColaboracionEvaluacion } from './useColaboracionEvaluacion'

const respuesta = (revision = 1, presentes = []) => ({ data: { presentes, revision, estado: 'en_proceso', actualizada_en: null } })
const vaciarPendientes = () => act(async () => { await vi.advanceTimersByTimeAsync(0) })
const avanzar = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

beforeEach(() => {
  vi.useFakeTimers()
  latidoColaboracion.mockReset()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('useColaboracionEvaluacion', () => {
  it('consulta al abrir y repite cada pocos segundos', async () => {
    latidoColaboracion.mockResolvedValue(respuesta())
    renderHook(() => useColaboracionEvaluacion(5, { revision: 1 }))
    await vaciarPendientes()
    expect(latidoColaboracion).toHaveBeenCalledTimes(1)
    expect(latidoColaboracion).toHaveBeenCalledWith(5)

    await avanzar(INTERVALO_COLABORACION_MS)
    expect(latidoColaboracion).toHaveBeenCalledTimes(2)
  })

  it('entrega quién más tiene abierta la evaluación', async () => {
    latidoColaboracion.mockResolvedValue(respuesta(1, [{ id: 20, name: 'Ana', rol: 'Instructor' }]))
    const { result } = renderHook(() => useColaboracionEvaluacion(5, { revision: 1 }))
    await vaciarPendientes()

    expect(result.current.presentes).toEqual([{ id: 20, name: 'Ana', rol: 'Instructor' }])
  })

  it('si la revisión del servidor es distinta a la conocida, avisa para cargar los cambios', async () => {
    latidoColaboracion.mockResolvedValue(respuesta(4))
    const alCambiarRevision = vi.fn().mockResolvedValue()
    renderHook(() => useColaboracionEvaluacion(5, { revision: 3, alCambiarRevision }))
    await vaciarPendientes()

    expect(alCambiarRevision).toHaveBeenCalledWith(4)
  })

  it('si la revisión es la misma no avisa', async () => {
    latidoColaboracion.mockResolvedValue(respuesta(3))
    const alCambiarRevision = vi.fn()
    renderHook(() => useColaboracionEvaluacion(5, { revision: 3, alCambiarRevision }))
    await vaciarPendientes()
    await avanzar(INTERVALO_COLABORACION_MS)

    expect(alCambiarRevision).not.toHaveBeenCalled()
  })

  it('si todavía nadie guardó (revisión null) no avisa', async () => {
    latidoColaboracion.mockResolvedValue({ data: { presentes: [], revision: null } })
    const alCambiarRevision = vi.fn()
    renderHook(() => useColaboracionEvaluacion(5, { revision: null, alCambiarRevision }))
    await vaciarPendientes()

    expect(alCambiarRevision).not.toHaveBeenCalled()
  })

  it('si la pantalla no tenía evaluación y otra persona la crea, avisa', async () => {
    latidoColaboracion.mockResolvedValue(respuesta(1))
    const alCambiarRevision = vi.fn().mockResolvedValue()
    renderHook(() => useColaboracionEvaluacion(5, { revision: null, alCambiarRevision }))
    await vaciarPendientes()

    expect(alCambiarRevision).toHaveBeenCalledWith(1)
  })

  it('mientras se guarda no compara: el propio guardado no es un cambio ajeno', async () => {
    latidoColaboracion.mockResolvedValue(respuesta(4))
    const alCambiarRevision = vi.fn()
    renderHook(() => useColaboracionEvaluacion(5, { revision: 3, alCambiarRevision, pausado: true }))
    await vaciarPendientes()

    expect(alCambiarRevision).not.toHaveBeenCalled()
  })

  it('si una consulta falla sigue intentando', async () => {
    latidoColaboracion.mockRejectedValueOnce(new Error('sin red'))
    latidoColaboracion.mockResolvedValue(respuesta(1, [{ id: 2, name: 'Luis', rol: 'Aprendiz' }]))
    const { result } = renderHook(() => useColaboracionEvaluacion(5, { revision: 1 }))
    await vaciarPendientes()
    expect(result.current.presentes).toEqual([])

    await avanzar(INTERVALO_COLABORACION_MS)
    expect(result.current.presentes).toHaveLength(1)
  })

  it('al cerrar la pantalla deja de consultar', async () => {
    latidoColaboracion.mockResolvedValue(respuesta())
    const { unmount } = renderHook(() => useColaboracionEvaluacion(5, { revision: 1 }))
    await vaciarPendientes()
    unmount()

    await avanzar(INTERVALO_COLABORACION_MS * 3)
    expect(latidoColaboracion).toHaveBeenCalledTimes(1)
  })

  it('con la pestaña oculta no consulta y al volver consulta de inmediato', async () => {
    latidoColaboracion.mockResolvedValue(respuesta())
    const visibilidad = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    renderHook(() => useColaboracionEvaluacion(5, { revision: 1 }))
    await vaciarPendientes()
    await avanzar(INTERVALO_COLABORACION_MS * 2)
    expect(latidoColaboracion).not.toHaveBeenCalled()

    visibilidad.mockReturnValue('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await vaciarPendientes()
    expect(latidoColaboracion).toHaveBeenCalledTimes(1)
    visibilidad.mockRestore()
  })
})
