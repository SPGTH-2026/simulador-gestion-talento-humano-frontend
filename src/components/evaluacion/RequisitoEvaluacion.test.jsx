import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import RequisitoEvaluacion from './RequisitoEvaluacion'

afterEach(cleanup)

const documento = { id: 1, nombre: 'Documento de identidad', estado: 'subido', obligatorio: true, archivo: { nombre: 'x.pdf' } }

const montar = (extra = {}) =>
  render(
    <ul>
      <RequisitoEvaluacion
        documento={documento}
        puntos={25}
        aporte={0}
        respuestas={{}}
        itemMarcas={{}}
        activo={false}
        actualizado={false}
        soloLectura={false}
        onCalificar={() => {}}
        onMarcaDocumento={() => {}}
        {...extra}
      />
    </ul>,
  )

describe('fila de requisito del evaluador', () => {
  it('con la etiqueta «Corregido por el aspirante» el bloque de datos puede encogerse para no empujar «Calificar» a otro renglón', () => {
    montar({ actualizado: true })
    expect(screen.getByText('Corregido por el aspirante')).toBeTruthy()
    const datos = screen.getByText('Documento de identidad').parentElement
    expect(datos.className).toContain('@min-[36rem]:flex-1')
    expect(datos.className).toContain('@min-[36rem]:basis-64')
  })

  it('la acción sigue siendo la misma con y sin la etiqueta', () => {
    montar()
    expect(screen.getByRole('button', { name: /Calificar documento/ })).toBeTruthy()
    cleanup()
    montar({ actualizado: true })
    expect(screen.getByRole('button', { name: /Calificar documento/ })).toBeTruthy()
  })

  it('con el documento abierto dice «Documento abierto» y al cerrarse recupera «Calificar»', () => {
    montar({ activo: true })
    const boton = screen.getByRole('button', { name: 'Documento abierto: Documento de identidad' })
    expect(boton.textContent).toBe('Documento abierto')
    expect(boton.getAttribute('aria-current')).toBe('true')
    cleanup()
    montar({ activo: false })
    expect(screen.getByRole('button', { name: /Calificar documento/ }).textContent).toBe('Calificar')
  })

  it('en solo lectura sigue diciendo «Ver documento» y, abierto, «Documento abierto»', () => {
    montar({ soloLectura: true })
    expect(screen.getByRole('button', { name: /Calificar documento/ }).textContent).toBe('Ver documento')
    cleanup()
    montar({ soloLectura: true, activo: true })
    expect(screen.getByRole('button').textContent).toBe('Documento abierto')
  })
})
