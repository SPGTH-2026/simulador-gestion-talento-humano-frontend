import { describe, expect, it } from 'vitest'
import { postulacionSoloLectura } from './postulacionSoloLectura'

const panel = (extra) => ({ vista: { postulacion: { id: 7 } }, editable: false, editableDatos: false, correccionVigente: false, ...extra })

describe('postulacionSoloLectura', () => {
  it('es consulta cuando no hay nada que editar (enviada, o convocatoria sin publicar o cerrada)', () => {
    expect(postulacionSoloLectura(panel())).toBe(true)
  })

  it('un borrador o una retirada editables siguen con el panel', () => {
    expect(postulacionSoloLectura(panel({ editable: true, editableDatos: true }))).toBe(false)
  })

  it('con una corrección vigente se conserva el panel', () => {
    expect(postulacionSoloLectura(panel({ correccionVigente: true }))).toBe(false)
  })

  it('sin postulación todavía (detalle de la convocatoria) nunca es consulta', () => {
    expect(postulacionSoloLectura({ vista: { postulacion: { id: null } }, editable: false })).toBe(false)
  })
})
