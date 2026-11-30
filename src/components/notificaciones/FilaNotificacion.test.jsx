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

describe('aviso «Debes corregir documentos»', () => {
  const montarAviso = (url) =>
    render(
      <MemoryRouter>
        <FilaNotificacion
          item={{ ...item('2026-11-29T19:35:00+00:00'), tipo: 'correccion_solicitada', titulo: 'Debes corregir documentos', url }}
          onLeer={() => {}}
          onOcultar={() => {}}
          onRestaurar={() => {}}
        />
      </MemoryRouter>,
    )

  it('uno nuevo ofrece «Corregir documentos» y abre la corrección de su postulación', () => {
    montarAviso('/postulaciones/51/documentos?correccion=1')
    expect(screen.getByRole('link', { name: 'Corregir documentos' }).getAttribute('href')).toBe('/postulaciones/51/documentos?correccion=1')
  })

  it('uno anterior (solo con /mis-postulaciones) no inventa la postulación: abre Mis evaluaciones', () => {
    montarAviso('/mis-postulaciones')
    expect(screen.getByRole('link', { name: 'Corregir documentos' }).getAttribute('href')).toBe('/mis-evaluaciones')
  })

  it('el aviso del personal, sin destino, no ofrece acción', () => {
    montarAviso(null)
    expect(screen.queryByRole('link', { name: 'Corregir documentos' })).toBeNull()
  })
})

describe('aviso «Recepción de postulaciones cerrada»', () => {
  const montarCierre = (url) =>
    render(
      <MemoryRouter>
        <FilaNotificacion
          item={{ ...item('2026-11-29T19:35:00+00:00'), tipo: 'convocatoria_recepcion_cerrada', titulo: 'Recepción de postulaciones cerrada', url }}
          onLeer={() => {}}
          onOcultar={() => {}}
          onRestaurar={() => {}}
        />
      </MemoryRouter>,
    )

  it('a quien no se postuló no le ofrece ir al listado de convocatorias (tampoco los avisos antiguos)', () => {
    montarCierre('/convocatorias')
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('a quien sí se postuló sigue llevándolo a su postulación', () => {
    montarCierre('/mis-postulaciones')
    expect(screen.getByRole('link', { name: 'Ver postulación' }).getAttribute('href')).toBe('/mis-postulaciones')
  })
})
