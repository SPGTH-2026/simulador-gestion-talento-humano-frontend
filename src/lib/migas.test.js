import { describe, expect, it } from 'vitest'
import { migasDe } from './migas'

describe('migas: quién entra y desde dónde', () => {
  it('el detalle abierto desde Mis postulaciones nace de esa pantalla', () => {
    expect(migasDe('/convocatorias/12', { desde: 'mis-postulaciones' })).toEqual([
      { texto: 'Mis postulaciones', to: '/mis-postulaciones' },
      { texto: 'Convocatoria' },
    ])
  })

  it('con un solo hijo visible el módulo es un enlace directo, sin «Listado»', () => {
    const can = (permiso) => permiso === 'convocatorias:ver'
    expect(migasDe('/convocatorias/12', { can })).toEqual([{ texto: 'Convocatorias', to: '/convocatorias' }, { texto: 'Detalle' }])
  })
})
