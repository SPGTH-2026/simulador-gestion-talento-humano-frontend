import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import VistaConsultaPostulacion from './VistaConsultaPostulacion'
import * as api from '../../api/postulacionesDocumentos'

vi.mock('../../api/postulacionesDocumentos', () => ({ estadoDocumentos: vi.fn() }))
vi.mock('../../api/mensajeError', () => ({ mensajeError: (e) => String(e?.message ?? e) }))
vi.mock('../ui/VisorDocumento', () => ({ default: ({ titulo }) => <div role="dialog">{titulo}</div> }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const base = (extra = {}) => ({
  postulacion: { id: 7, estado: { codigo: 'postulada', nombre: 'Postulada' } },
  convocatoria: { id: 1, nombre: 'Analista' },
  datos_personales: { completo: true, es_menor: false, datos: null },
  documentos: [
    { parametro: { id: 1, nombre: 'Hoja de vida' }, estado: 'subido', archivo: { id: 9, nombre_original: 'hoja.pdf' } },
    { parametro: { id: 2, nombre: 'Tarjeta profesional' }, estado: 'pendiente', archivo: null },
  ],
  ...extra,
})

describe('consulta de una postulación con resultado publicado', () => {
  it('sin datos personales guardados lo dice y no muestra campos ni instrucciones de formulario', async () => {
    api.estadoDocumentos.mockResolvedValue(base())
    render(<VistaConsultaPostulacion postulacionId={7} />)
    expect(await screen.findByText('No hay información registrada para esta postulación.')).toBeTruthy()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByText(/Llénalos/)).toBeNull()
    expect(screen.queryByText(/autorización/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /enviar|continuar|guardar|reemplazar|cargar/i })).toBeNull()
  })

  it('con datos los muestra en lectura y los documentos son consultables', async () => {
    const datos = { nombres: 'Ana', apellidos: 'Ruiz', tipo_documento_identidad: { nombre: 'Cédula' }, numero_documento: '123', fecha_nacimiento: '2000-01-01', telefono: '+573001234567', departamento: { nombre: 'Meta' }, municipio: { nombre: 'Granada' }, nivel_formacion: { nombre: 'Tecnólogo' } }
    api.estadoDocumentos.mockResolvedValue(base({ datos_personales: { completo: true, es_menor: false, datos } }))
    render(<VistaConsultaPostulacion postulacionId={7} />)
    expect(await screen.findByText('Ana Ruiz')).toBeTruthy()
    expect(screen.getByText(/solo lectura/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Ver documento: Hoja de vida' }))
    expect(screen.getByRole('dialog').textContent).toBe('Hoja de vida')
    // El documento sin archivo se lista pero no ofrece «Ver».
    expect(screen.queryByRole('button', { name: 'Ver documento: Tarjeta profesional' })).toBeNull()
  })

  it('si falla muestra un error recuperable', async () => {
    api.estadoDocumentos.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValue(base())
    render(<VistaConsultaPostulacion postulacionId={7} />)
    expect(await screen.findByText('Sin conexión')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('No hay información registrada para esta postulación.')).toBeTruthy()
  })
})
