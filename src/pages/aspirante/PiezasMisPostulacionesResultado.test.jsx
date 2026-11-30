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
const acciones = (p, publicada = true) => {
  const irAResultado = vi.fn()
  const irADocumentos = vi.fn()
  render(
    <MemoryRouter>
      <BloqueAcciones postulacion={p} publicada={publicada} ventanaAbierta={false} enVuelo={false} irADocumentos={irADocumentos} irAResultado={irAResultado} cambiarEstado={() => {}} reabrir={() => {}} descartar={() => {}} />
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

  it('con resultado publicado queda una sola acción, «Ver resultado», sin «Ver documentos» ni «Retirarse»', () => {
    const { irAResultado } = acciones(postulacion({ resultado_seleccion: { resultado: 'no_seleccionado', publicado_at: '2026-11-29T20:00:00+00:00' } }))
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Ver resultado'])
    expect(screen.queryByText(/ya no está publicada/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultado' }))
    expect(irAResultado).toHaveBeenCalledTimes(1)
  })

  it('sin resultado publicado conserva sus acciones de siempre', () => {
    acciones(postulacion())
    expect(screen.queryByRole('button', { name: 'Ver resultado' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Ver documentos' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retirarse' })).toBeTruthy()
  })

  it('con la convocatoria no publicada no se ofrece «Retirarse» ni «Descartar» (solo el aviso)', () => {
    acciones(postulacion(), false)
    expect(screen.queryByRole('button', { name: 'Retirarse' })).toBeNull()
    expect(screen.getByText(/ya no está publicada/)).toBeTruthy()
    cleanup()
    acciones(postulacion({ estado: { codigo: 'borrador', nombre: 'Borrador' } }), false)
    expect(screen.queryByRole('button', { name: 'Descartar' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Continuar postulación' })).toBeTruthy()
  })
})
