import { useCallback, useState } from 'react'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Guardado automático de datos personales frente a respuestas tardías, cambios durante el guardado y errores: la casilla de
// autorización, «Autorizado» y «Continuar a documentos» deben quedar siempre coherentes con lo que el servidor registró.

afterEach(cleanup)

vi.mock('../../api/convocatorias', () => ({
  listaParametros: vi.fn(async (tema) => ({
    data: tema === 'tipo_documento_identidad' ? [{ id: 1, codigo: 'cc', nombre: 'Cédula de ciudadanía' }] : [{ id: 2, codigo: 'tecnologo', nombre: 'Tecnólogo' }],
  })),
}))
vi.mock('../../api/ubicaciones', () => ({
  listaDepartamentos: vi.fn().mockResolvedValue([{ codigo: '05', nombre: 'Antioquia' }]),
  listaMunicipios: vi.fn().mockResolvedValue([{ codigo: '05001', nombre: 'Medellín' }]),
}))
vi.mock('../../api/postulacionesDocumentos', () => ({ guardarDatosPersonales: vi.fn() }))

import { guardarDatosPersonales } from '../../api/postulacionesDocumentos'
import CamposDatosPersonales from './CamposDatosPersonales'
import { useSeccionDatosPersonales } from './useSeccionDatosPersonales'

const anios = (n) => {
  const f = new Date()
  f.setFullYear(f.getFullYear() - n)
  return f.toISOString().slice(0, 10)
}

const CODIGOS = ['sexo', 'tipo_documento_identidad', 'departamento', 'municipio', 'nivel_formacion']
// Lo que el servidor devuelve a partir de lo guardado: los catálogos como { codigo } y la autorización que, una vez dada, se mantiene.
const servidor = { datos: null }
function guardarEnServidor(cuerpo) {
  const previa = servidor.datos?.acepta_tratamiento_datos ?? false
  servidor.datos = {
    ...cuerpo,
    ...Object.fromEntries(CODIGOS.map((c) => [c, cuerpo[c] ? { codigo: cuerpo[c] } : null])),
    acepta_tratamiento_datos: previa || Boolean(cuerpo.acepta_tratamiento_datos),
  }
}

const datosAdulto = (acepta) => ({
  sexo: { codigo: 'hombre' }, nombres: 'Camilo', apellidos: 'Rojas', tipo_documento_identidad: { codigo: 'cc' }, numero_documento: '1012345678',
  fecha_nacimiento: anios(25), telefono: '3001234567', departamento: { codigo: '05' }, municipio: { codigo: '05001' },
  nivel_formacion: { codigo: 'tecnologo' }, acepta_tratamiento_datos: acepta,
})

const asegurar = vi.fn().mockResolvedValue({ postulacionId: 7 })
const onError = vi.fn()

// La página real: los datos vienen del servidor y se releen tras cada guardado.
function Pagina({ inicial }) {
  const [datos, setDatos] = useState(inicial)
  const recargar = useCallback(async () => setDatos(servidor.datos), [])
  const d = useSeccionDatosPersonales({ datos, editable: true, asegurar, onRecargar: recargar, onError })
  return <CamposDatosPersonales d={d} editable onContinuar={() => {}} />
}

// Guardado que el test resuelve cuando quiere (respuesta tardía).
function guardadoPendiente() {
  let resolver
  guardarDatosPersonales.mockImplementationOnce((_id, cuerpo) => new Promise((r) => { resolver = () => { guardarEnServidor(cuerpo); r({}) } }))
  return () => resolver()
}

const autorizacion = () => screen.getByRole('checkbox', { name: /autorizo el tratamiento/i })
const continuar = () => screen.getByRole('button', { name: /continuar a documentos/i })
const llamadas = () => guardarDatosPersonales.mock.calls.length

beforeEach(() => {
  vi.clearAllMocks()
  asegurar.mockResolvedValue({ postulacionId: 7 })
  guardarDatosPersonales.mockImplementation(async (_id, cuerpo) => guardarEnServidor(cuerpo))
})

describe('Datos personales: guardado automático y autorización', () => {
  it('desmarcar la casilla mientras se registra la autorización no la deja vacía junto a «Autorizado»', async () => {
    servidor.datos = datosAdulto(false)
    const responder = guardadoPendiente()
    render(<Pagina inicial={servidor.datos} />)

    fireEvent.click(autorizacion())
    await waitFor(() => expect(llamadas()).toBe(1), { timeout: 3000 })
    fireEvent.click(autorizacion()) // segundo toque mientras el guardado está en curso
    responder()

    await waitFor(() => expect(screen.getByText('Autorizado')).toBeTruthy())
    expect(autorizacion().checked).toBe(true)
    expect(autorizacion().disabled).toBe(true)
    await waitFor(() => expect(continuar().disabled).toBe(false), { timeout: 3000 })
  })

  it('con la autorización registrada y la casilla desmarcada en pantalla, se ve marcada y deja continuar', async () => {
    servidor.datos = datosAdulto(true)
    render(<Pagina inicial={servidor.datos} />)

    expect(autorizacion().checked).toBe(true)
    expect(screen.getByText(/ya quedó registrada/i)).toBeTruthy()
    expect(continuar().disabled).toBe(false)
    await new Promise((r) => setTimeout(r, 700))
    expect(llamadas()).toBe(0) // lo que ya está guardado no se vuelve a mandar
  })

  it('lo escrito mientras el primer guardado está en curso no lo pisa la relectura', async () => {
    servidor.datos = null
    const responder = guardadoPendiente()
    render(<Pagina inicial={null} />)
    await waitFor(() => expect(screen.getByRole('option', { name: 'Antioquia' })).toBeTruthy())
    await waitFor(() => expect(screen.getByRole('option', { name: 'Cédula de ciudadanía' })).toBeTruthy())
    const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
    escribir(/^nombres/i, 'Camilo')
    escribir(/^apellidos/i, 'Rojas')
    escribir(/^tipo de documento/i, 'cc')
    escribir(/^número de documento/i, '1012345678')
    escribir(/fecha de nacimiento/i, anios(25))
    escribir(/^nivel de formación/i, 'tecnologo')
    escribir(/^teléfono/i, '3001234567')
    fireEvent.click(screen.getByRole('radio', { name: 'Masculino' }))
    escribir(/^departamento/i, '05')
    await waitFor(() => expect(screen.getByRole('option', { name: 'Medellín' })).toBeTruthy())
    escribir(/^municipio/i, '05001')
    await waitFor(() => expect(llamadas()).toBe(1), { timeout: 3000 })

    // Cambia de sexo y marca la autorización antes de que responda el primer guardado.
    fireEvent.click(screen.getByRole('radio', { name: 'Femenino' }))
    fireEvent.click(autorizacion())
    responder()

    await waitFor(() => expect(llamadas()).toBe(2), { timeout: 3000 })
    expect(screen.getByRole('radio', { name: 'Femenino' }).checked).toBe(true)
    expect(guardarDatosPersonales.mock.calls[1][1]).toMatchObject({ sexo: 'mujer', acepta_tratamiento_datos: true })
    await waitFor(() => expect(continuar().disabled).toBe(false), { timeout: 3000 })
  })

  it('si el guardado falla, conserva lo escrito y explica el motivo', async () => {
    servidor.datos = datosAdulto(true)
    guardarDatosPersonales.mockRejectedValueOnce({ response: { status: 500, data: {} } })
    render(<Pagina inicial={servidor.datos} />)

    fireEvent.change(screen.getByLabelText(/^teléfono/i), { target: { value: '3110000000' } })

    await waitFor(() => expect(screen.getByText(/no se pudieron guardar tus datos/i)).toBeTruthy(), { timeout: 3000 })
    expect(screen.getByLabelText(/^teléfono/i).value).toBe('3110000000')
    expect(autorizacion().checked).toBe(true)
    expect(continuar().disabled).toBe(true)
  })

  it('«Guardando tus datos…» es del formulario: cambiar el sexo no lo muestra en la autorización', async () => {
    servidor.datos = datosAdulto(true)
    const responder = guardadoPendiente()
    render(<Pagina inicial={servidor.datos} />)

    fireEvent.click(screen.getByRole('radio', { name: 'Femenino' }))

    await waitFor(() => expect(llamadas()).toBe(1), { timeout: 3000 })
    expect(screen.getAllByText('Guardando tus datos…').length).toBeGreaterThan(0)
    const recuadro = screen.getByRole('heading', { name: 'Autorización de datos' }).closest('section')
    expect(within(recuadro).queryByText(/guardando/i)).toBeNull()
    expect(within(recuadro).getByText('Autorizado')).toBeTruthy()
    responder()
    await waitFor(() => expect(continuar().disabled).toBe(false), { timeout: 3000 })
  })
})
