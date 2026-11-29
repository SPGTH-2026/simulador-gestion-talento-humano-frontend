import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { DisposicionCorreccion, EnvioCorreccion, ObservacionesCorreccion, ResumenCorreccion } from './CorreccionDocumentos'

afterEach(cleanup)

const resumen = (ronda) => ({
  ordinarias_max: 2,
  historial: [],
  ronda_actual: { tipo: 'ordinaria', numero: 1, observaciones: 'Falta firma', solicitada_por: { name: 'Ana' }, ...ronda },
})

describe('Corregir documentos en dos columnas', () => {
  it('el resumen va primero en el orden de lectura y el contenido principal después', () => {
    render(
      <DisposicionCorreccion lateral={<p>Resumen</p>}>
        <p>Principal</p>
      </DisposicionCorreccion>,
    )
    const textos = screen.getAllByText(/Resumen|Principal/).map((e) => e.textContent)
    expect(textos).toEqual(['Resumen', 'Principal'])
  })

  it('las observaciones van en la columna principal y el resumen no las repite', () => {
    const r = resumen({ estado: 'vigente', fecha_limite: '2026-12-01T20:08:00+00:00' })
    render(
      <>
        <ObservacionesCorreccion resumen={r} />
        <ResumenCorreccion resumen={r} total={2} corregidos={1} />
      </>,
    )
    expect(screen.getAllByText('Falta firma')).toHaveLength(1)
    expect(screen.getByText('Observaciones de Ana')).toBeTruthy()
    expect(screen.getByText('1 de 2')).toBeTruthy()
    expect(screen.getByText(/Vence el/)).toBeTruthy()
  })

  it('con la ronda cerrada el mensaje reemplaza a la línea de plazo (no se repite la fecha)', () => {
    render(<ResumenCorreccion resumen={resumen({ estado: 'vencida', fecha_limite: '2026-11-27T06:01:14+00:00' })} total={2} corregidos={0} />)
    expect(screen.getAllByText(/27\/11\/2026/)).toHaveLength(1)
    expect(screen.queryByText(/^Venció el/)).toBeNull()
  })

  it('el envío no repite el avance y solo existe con la ronda vigente', () => {
    const { rerender } = render(<EnvioCorreccion resumen={resumen({ estado: 'vigente' })} total={2} corregidos={1} enviando={false} onEnviar={() => {}} />)
    expect(screen.queryByText(/Falta/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Enviar corrección' }).disabled).toBe(true)
    rerender(<EnvioCorreccion resumen={resumen({ estado: 'vencida' })} total={2} corregidos={1} enviando={false} onEnviar={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Enviar corrección' })).toBeNull()
  })
})
