import { describe, expect, it } from 'vitest'
import { agruparMotivos } from './motivosEvaluacionPendiente'

describe('agruparMotivos', () => {
  it('agrupa por motivo con su acción y deja al final los que el servidor no distinguió', () => {
    const g = agruparMotivos([
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Luis', motivo: 'habilitacion_pendiente' },
      { id: 3, nombre: 'Eva', motivo: 'referencia_requerida' },
      { id: 4, nombre: 'Pau', motivo: 'habilitacion_pendiente' },
      { id: 5, nombre: null, motivo: 'codigo_nuevo' },
    ])
    expect(g.map((x) => x.clave)).toEqual(['habilitacion_pendiente', 'referencia_requerida', 'sin_detalle'])
    expect(g[0].titulo).toBe('Evaluación sin finalizar')
    expect(g[0].nombres).toEqual(['Luis', 'Pau'])
    expect(g[2].nombres).toEqual(['Ana', 'Postulación 5'])
    expect(g[2].accion).toBeUndefined()
  })
})
