import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import EsqueletoMisPostulaciones from '../../pages/aspirante/EsqueletoMisPostulaciones'
import EsqueletoMisDocumentos from '../../pages/aspirante/EsqueletoMisDocumentos'
import FilasCargandoUsuarios from '../../pages/usuarios/FilasCargandoUsuarios'
import EsqueletoFinalistas from '../seleccion/EsqueletoFinalistas'
import EsqueletoReferencia from '../seleccion/EsqueletoReferencia'
import EsqueletoHistorial from '../seleccion/EsqueletoHistorial'
import EsqueletoComparador from '../seleccion/EsqueletoComparador'
import EsqueletoPortafolio from '../../pages/documentos/EsqueletoPortafolio'
import EsqueletoBloqueInicio from '../inicio/EsqueletoBloqueInicio'

afterEach(cleanup)

// Los esqueletos de cada pantalla repiten las columnas y bloques del contenido real de hoy (no una forma genérica).
describe('esqueletos de pantallas con la forma real', () => {
  it('Mis postulaciones: tabla de 5 columnas con sus títulos (desde md) y tarjetas con los tres datos y las acciones en móvil', () => {
    const { container } = render(<EsqueletoMisPostulaciones />)
    for (const titulo of ['Convocatoria', 'Postulación', 'Estado', 'Estado de la convocatoria', 'Acciones']) {
      expect(screen.getByText(titulo)).toBeTruthy()
    }
    expect(container.querySelectorAll('[role=status]')).toHaveLength(1)
    const tarjetas = container.querySelectorAll('ul > li')
    expect(tarjetas).toHaveLength(3)
    expect(tarjetas[0].querySelectorAll('.grid > div')).toHaveLength(3)
    expect(tarjetas[0].querySelectorAll('.border-t .h-11')).toHaveLength(2)
  })

  it('Mis documentos: cada postulación con etiqueta, convocatoria, botón de gestión y línea de resumen', () => {
    const { container } = render(<EsqueletoMisDocumentos n={2} />)
    expect(screen.getByRole('status').textContent).toContain('Cargando tus postulaciones…')
    expect(container.querySelectorAll('.space-y-3 > div')).toHaveLength(2)
    const botones = [...container.querySelectorAll('span')].filter((h) => String(h.className).includes('sm:w-48'))
    expect(botones).toHaveLength(2)
  })

  it('Usuarios: filas de tabla con las seis columnas y un solo aviso de carga', () => {
    render(
      <table>
        <tbody>
          <FilasCargandoUsuarios filas={3} />
        </tbody>
      </table>,
    )
    const filas = document.querySelectorAll('tbody > tr')
    expect(filas).toHaveLength(3)
    expect(filas[0].querySelectorAll('td')).toHaveLength(6)
    expect(screen.getAllByRole('status')).toHaveLength(1)
  })

  it('Finalistas: título con su etiqueta, línea de confirmación y tabla Aspirante · Puesto y resultado', () => {
    render(<EsqueletoFinalistas />)
    expect(screen.getByText('Aspirante')).toBeTruthy()
    expect(screen.getByText('Puesto · resultado')).toBeTruthy()
    expect(screen.getAllByRole('status')).toHaveLength(1)
  })
})

describe('esqueletos de Inicio, Portafolio y Selección (humo)', () => {
  it.each([
    ['Inicio', <EsqueletoBloqueInicio key="a" texto="Cargando tus convocatorias…" filas={3} />, 'Cargando tus convocatorias…'],
    ['Portafolio', <EsqueletoPortafolio key="b" n={2} />, null],
    ['Referencia', <EsqueletoReferencia key="c" evaluaciones={2} />, null],
    ['Historial', <EsqueletoHistorial key="d" filas={3} />, null],
    ['Comparador', <EsqueletoComparador key="e" n={3} criterios={4} />, null],
  ])('%s: una sola región de estado ocupada y huecos decorativos', (_n, el, texto) => {
    const { container } = render(el)
    const regiones = container.querySelectorAll('[role=status]')
    expect(regiones).toHaveLength(1)
    expect(regiones[0].getAttribute('aria-busy')).toBe('true')
    if (texto) expect(regiones[0].textContent).toContain(texto)
    expect(container.querySelectorAll('[aria-hidden="true"] span').length).toBeGreaterThan(3)
  })
})
