import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import EsqueletoConvocatorias from './listado/EsqueletoConvocatorias'
import EsqueletoEditarConvocatoria from './EsqueletoEditarConvocatoria'
import EsqueletoConfiguracion from '../../components/seleccion/EsqueletoConfiguracion'
import { ULTIMA_ETAPA } from '../../components/convocatorias/convocatoriaWizardUtils'

afterEach(cleanup)

describe('esqueletos con la forma del contenido real', () => {
  it('listado de convocatorias: tarjetas completas en la rejilla 1, 2 y 3 columnas, con o sin identificador y gestión', () => {
    const { container } = render(<EsqueletoConvocatorias />)
    expect(container.querySelector('ul').className).toContain('md:grid-cols-2')
    expect(container.querySelector('ul').className).toContain('xl:grid-cols-3')
    const tarjetas = container.querySelectorAll('ul > li')
    expect(tarjetas).toHaveLength(6)
    // Cada tarjeta trae las cuatro celdas de datos y un solo botón de acción (aspirante).
    expect(tarjetas[0].querySelectorAll('.grid-cols-2 > div')).toHaveLength(4)
    expect(tarjetas[0].querySelectorAll('.h-11')).toHaveLength(1)
    // En una columna solo se ven 2; el resto aparece con el ancho que lo permite.
    expect(tarjetas[2].className).toContain('hidden md:flex')
    expect(tarjetas[4].className).toContain('hidden xl:flex')
  })

  it('con gestión añade la celda de postulaciones y la fila de acciones; con identificador, el hueco del código a la izquierda', () => {
    const { container } = render(<EsqueletoConvocatorias conGestion conIdentificador />)
    const tarjeta = container.querySelector('ul > li')
    expect(tarjeta.querySelectorAll('.grid-cols-2 > div')).toHaveLength(5)
    expect(tarjeta.querySelectorAll('.h-11')).toHaveLength(2)
    expect(tarjeta.firstElementChild.className).toContain('justify-between')
    cleanup()
    const { container: sin } = render(<EsqueletoConvocatorias />)
    expect(sin.querySelector('ul > li').firstElementChild.className).toContain('justify-start')
  })

  it('editar convocatoria: pasos a la izquierda, tarjeta del paso con campos en dos columnas y la barra de botones', () => {
    const { container } = render(<EsqueletoEditarConvocatoria />)
    const conClase = (parte) => [...container.querySelectorAll('div')].filter((d) => String(d.className).includes(parte))
    expect(conClase('lg:grid-cols-[17rem_minmax(0,1fr)]')).toHaveLength(1)
    // La lista de pasos de escritorio tiene tantas filas como pasos del asistente.
    const lista = conClase('hidden flex-col gap-0.5 lg:flex')[0]
    expect(lista.children).toHaveLength(ULTIMA_ETAPA)
    // Dos grupos de campos (Datos del cargo y Condiciones laborales) con su subtítulo; el primero empieza con el nombre a todo el ancho.
    const grupos = conClase('md:grid-cols-2')
    expect(grupos).toHaveLength(2)
    expect(grupos[0].children).toHaveLength(4)
    expect(String(grupos[0].children[0].className)).toContain('md:col-span-2')
    expect(grupos[1].children).toHaveLength(5)
    // Barra Anterior · Guardar · Siguiente.
    expect(conClase('grid-cols-2 gap-2 sm:flex')[0].children).toHaveLength(3)
  })

  it('configuración de Preselección: una tarjeta con el estado, el aviso y las cuatro actividades', () => {
    const { container } = render(<EsqueletoConfiguracion />)
    expect(container.querySelectorAll('[role=status]')).toHaveLength(1)
    expect(container.querySelector('[role=status] .sr-only').textContent).toBe('Cargando configuración…')
    const opciones = [...container.querySelectorAll('div')].filter((d) => String(d.className).includes('items-start gap-3 rounded-xl border'))
    expect(opciones).toHaveLength(4)
  })
})
