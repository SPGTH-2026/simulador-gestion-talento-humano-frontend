import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import FilaNotificacion from './FilaNotificacion'

afterEach(cleanup)

const item = (created_at) => ({ id: 1, tipo: 'correccion_respondida', titulo: 'Corrección enviada', mensaje: 'x', created_at, leida_at: null, oculta: false })

const montar = (created_at) =>
  render(
    <MemoryRouter>
      <FilaNotificacion item={item(created_at)} onLeer={() => {}} onOcultar={() => {}} onRestaurar={() => {}} />
    </MemoryRouter>,
  )

describe('hora de la notificación', () => {
  it('muestra fecha y hora de Colombia con « · », sin explicar la zona', () => {
    montar('2026-11-29T19:35:00+00:00')
    expect(screen.getByText('29/11/2026 · 14:35')).toBeTruthy()
    expect(screen.queryByText(/hora de Colombia/)).toBeNull()
  })

  it('la zona es la de Colombia aunque el instante cruce de día en UTC', () => {
    montar('2026-11-30T03:05:00+00:00')
    expect(screen.getByText('29/11/2026 · 22:05')).toBeTruthy()
  })

  it('conserva el instante guardado en el atributo dateTime', () => {
    montar('2026-11-29T19:35:00+00:00')
    expect(document.querySelector('time').getAttribute('dateTime')).toBe('2026-11-29T19:35:00+00:00')
  })
})

describe('aviso de corrección enviada', () => {
  it('con destino ofrece «Revisar corrección» y el enlace abre la revisión de esa postulación', () => {
    render(
      <MemoryRouter>
        <FilaNotificacion
          item={{ ...item('2026-11-29T19:35:00+00:00'), url: '/evaluacion/evaluar/504' }}
          onLeer={() => {}}
          onOcultar={() => {}}
          onRestaurar={() => {}}
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Revisar corrección/ }).getAttribute('href')).toBe('/evaluacion/evaluar/504')
  })
})

describe('aviso de resultado de selección', () => {
  it('ofrece «Ver resultado» y el enlace lleva al bloque de la propia postulación', () => {
    render(
      <MemoryRouter>
        <FilaNotificacion
          item={{ ...item('2026-11-29T19:35:00+00:00'), tipo: 'resultado_seleccion', titulo: 'Resultado de selección publicado', url: '/postulaciones/477/documentos#resultado-seleccion' }}
          onLeer={() => {}}
          onOcultar={() => {}}
          onRestaurar={() => {}}
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Ver resultado/ }).getAttribute('href')).toBe('/postulaciones/477/documentos#resultado-seleccion')
  })
})
