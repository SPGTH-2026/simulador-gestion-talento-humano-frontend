import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import CampoTelefono from './CampoTelefono'

afterEach(cleanup)

function Envoltura({ inicial = '', alCambiar }) {
  const [valor, setValor] = useState(inicial)
  return (
    <CampoTelefono
      etiqueta="Teléfono"
      requerido
      valor={valor}
      onCambio={(v) => {
        setValor(v)
        alCambiar?.(v)
      }}
    />
  )
}

const botonPais = () => screen.getByRole('button', { name: 'País del teléfono' })

function elegirPais(busqueda, nombre) {
  fireEvent.click(botonPais())
  fireEvent.change(screen.getByLabelText('Buscar país'), { target: { value: busqueda } })
  fireEvent.click(within(screen.getByRole('listbox')).getByText(nombre))
}

describe('CampoTelefono', () => {
  it('arranca con Colombia (+57) y no deja escribir letras', () => {
    const alCambiar = vi.fn()
    render(<Envoltura alCambiar={alCambiar} />)

    expect(botonPais().textContent).toContain('+57')
    const entrada = screen.getByRole('textbox', { name: /teléfono/i })
    fireEvent.change(entrada, { target: { value: '30a0b1' } })

    expect(entrada.value).toBe('3001')
    expect(alCambiar).toHaveBeenLastCalledWith('+57 3001')
  })

  it('en Colombia corta a 10 dígitos', () => {
    render(<Envoltura />)
    const entrada = screen.getByRole('textbox', { name: /teléfono/i })

    fireEvent.change(entrada, { target: { value: '30012345678901' } })
    expect(entrada.value).toBe('3001234567')
    expect(entrada.maxLength).toBe(10)
  })

  it('la lista trae todos los países y se busca por nombre sin tildes', () => {
    render(<Envoltura />)
    fireEvent.click(botonPais())

    expect(within(screen.getByRole('listbox')).getAllByRole('option').length).toBeGreaterThan(200)
    fireEvent.change(screen.getByLabelText('Buscar país'), { target: { value: 'peru' } })
    expect(within(screen.getByRole('listbox')).getByText('Perú')).toBeTruthy()
  })

  it('cambiar de país conserva el número y ajusta el largo', () => {
    const alCambiar = vi.fn()
    render(<Envoltura inicial="+57 3001234567" alCambiar={alCambiar} />)

    elegirPais('ecuador', 'Ecuador')

    expect(alCambiar).toHaveBeenLastCalledWith('+593 3001234567')
    expect(botonPais().textContent).toContain('+593')
  })

  it('recuerda el país elegido aunque el número esté vacío', () => {
    render(<Envoltura />)
    elegirPais('venezuela', 'Venezuela')

    expect(botonPais().textContent).toContain('+58')
  })

  it('muestra cuántos dígitos pide el país', () => {
    render(<Envoltura />)
    expect(screen.getByText(/10 dígitos, solo números/)).toBeTruthy()
  })

  it('un teléfono guardado sin código se muestra como colombiano', () => {
    render(<Envoltura inicial="3001234567" />)

    expect(botonPais().textContent).toContain('+57')
    expect(screen.getByRole('textbox', { name: /teléfono/i }).value).toBe('3001234567')
  })

  it('el botón muestra la bandera con el prefijo y la lista trae bandera y nombre de cada país', () => {
    render(<Envoltura />)
    const boton = botonPais()
    expect(boton.textContent).toBe('+57')
    expect(boton.querySelector('[aria-hidden="true"]:is(svg, img)')).not.toBeNull()
    fireEvent.click(boton)
    const colombia = within(screen.getByRole('listbox')).getByText('Colombia').closest('li')
    expect(colombia.textContent).toContain('+57')
    expect(colombia.querySelector('svg, img')).not.toBeNull()
    // Un país sin bandera dibujada no rompe la lista: conserva el nombre y el prefijo.
    fireEvent.change(screen.getByLabelText('Buscar país'), { target: { value: 'angola' } })
    expect(within(screen.getByRole('listbox')).getByText('Angola').closest('li').textContent).toContain('+244')
  })
})
