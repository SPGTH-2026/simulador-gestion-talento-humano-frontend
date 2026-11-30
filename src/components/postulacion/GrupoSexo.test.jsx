import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import GrupoSexo from './GrupoSexo'

afterEach(cleanup)

describe('Sexo', () => {
  it('usa la misma marca de obligatorio que los demás campos (roja y accesible)', () => {
    render(<GrupoSexo valor="" onCambio={() => {}} />)
    const leyenda = screen.getByRole('group', { name: /Sexo/ })
    expect(leyenda.textContent).toContain('(obligatorio)')
    const asterisco = leyenda.querySelector('[aria-hidden="true"]')
    expect(asterisco.className).toContain('text-peligro')
    expect(asterisco.textContent.trim()).toBe('*')
  })
})
