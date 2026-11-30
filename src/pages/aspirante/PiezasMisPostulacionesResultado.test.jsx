import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { BloqueAcciones, BloqueConvocatoria, BloqueEstadoPostulacion } from './PiezasMisPostulaciones'

afterEach(cleanup)

const postulacion = (extra = {}) => ({
  id: 7,
  estado: { codigo: 'postulada', nombre: 'Postulada' },
  convocatoria: { id: 1, nombre: 'Analista', cargo: 'Cargo', area: 'Área', estado: { codigo: 'en_proceso' } },
  ...extra,
})
const acciones = (p) => {
  const irAResultado = vi.fn()
  const irADocumentos = vi.fn()
  render(
    <MemoryRouter>
      <BloqueAcciones postulacion={p} publicada ventanaAbierta={false} enVuelo={false} irADocumentos={irADocumentos} irAResultado={irAResultado} cambiarEstado={() => {}} reabrir={() => {}} descartar={() => {}} />
    </MemoryRouter>,
  )
  return { irAResultado, irADocumentos }
}

describe('Mis postulaciones con resultado publicado', () => {
  it('el resultado va como etiqueta junto al título y el Estado queda solo con el estado de la postulación', () => {
    const p = postulacion({ resultado_seleccion: { resultado: 'no_seleccionado', publicado_at: '2026-11-29T20:00:00+00:00' } })
    render(
      <MemoryRouter>
        <BloqueConvocatoria convocatoria={p.convocatoria} resultado={p.resultado_seleccion} />
        <BloqueEstadoPostulacion postulacion={p} />
      </MemoryRouter>,
    )
    expect(screen.getAllByText('Resultado: No seleccionado')).toHaveLength(1)
    expect(screen.getByText('Postulada')).toBeTruthy()
    expect(screen.queryByText('Ver resultado')).toBeNull()
  })

  it('«Ver resultado» es la acción principal y «Ver documentos» queda como secundaria', () => {
    const { irAResultado, irADocumentos } = acciones(postulacion({ resultado_seleccion: { resultado: 'seleccionado', publicado_at: '2026-11-29T20:00:00+00:00' } }))
    const botones = screen.getAllByRole('button').map((b) => b.textContent)
    expect(botones.slice(0, 2)).toEqual(['Ver resultado', 'Ver documentos'])
    expect(screen.getByRole('button', { name: 'Ver resultado' }).className).toContain('bg-sena')
    expect(screen.getByRole('button', { name: 'Ver documentos' }).className).not.toContain('bg-sena-oscuro')
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultado' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ver documentos' }))
    expect(irAResultado).toHaveBeenCalledTimes(1)
    expect(irADocumentos).toHaveBeenCalledTimes(1)
  })

  it('sin resultado publicado conserva sus acciones de siempre', () => {
    acciones(postulacion())
    expect(screen.queryByRole('button', { name: 'Ver resultado' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Ver documentos' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retirarse' })).toBeTruthy()
  })
})
