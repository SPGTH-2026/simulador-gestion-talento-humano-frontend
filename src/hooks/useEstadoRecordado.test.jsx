import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import useEstadoRecordado, { olvidarEstadosRecordados } from './useEstadoRecordado'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

describe('useEstadoRecordado', () => {
  it('recuerda el valor al volver a montar (abrir un detalle y regresar)', () => {
    const primero = renderHook(() => useEstadoRecordado('x:pagina', 1))
    act(() => primero.result.current[1](4))
    primero.unmount()
    const segundo = renderHook(() => useEstadoRecordado('x:pagina', 1))
    expect(segundo.result.current[0]).toBe(4)
  })

  it('el valor inicial no se guarda y cerrar sesión borra lo recordado', () => {
    const { result } = renderHook(() => useEstadoRecordado('x:termino', ''))
    expect(sessionStorage.length).toBe(0)
    act(() => result.current[1]('ana'))
    expect(sessionStorage.length).toBe(1)
    olvidarEstadosRecordados()
    expect(sessionStorage.length).toBe(0)
    expect(renderHook(() => useEstadoRecordado('x:termino', '')).result.current[0]).toBe('')
  })
})
