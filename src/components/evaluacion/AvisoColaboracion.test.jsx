import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import AvisoColaboracion from './AvisoColaboracion'

afterEach(cleanup)

describe('AvisoColaboracion', () => {
  it('no muestra nada si nadie más está calificando', () => {
    const { container } = render(<AvisoColaboracion />)
    expect(container.firstChild).toBeNull()
  })

  it('avisa que otro aprendiz ya está calificando al aspirante', () => {
    render(<AvisoColaboracion presentes={[{ id: 20, name: 'Ana Pérez', rol: 'Aprendiz' }]} />)

    expect(screen.getByText(/Ana Pérez \(Aprendiz\)/)).toBeTruthy()
    expect(screen.getByText(/ya está calificando/)).toBeTruthy()
    expect(screen.getByText(/Es la misma evaluación/)).toBeTruthy()
  })

  it('con varias personas lo dice en plural', () => {
    render(
      <AvisoColaboracion
        presentes={[
          { id: 20, name: 'Ana', rol: 'Instructor' },
          { id: 21, name: 'Luis', rol: 'Aprendiz' },
        ]}
      />,
    )
    expect(screen.getByText(/Ana \(Instructor\) y Luis \(Aprendiz\)/)).toBeTruthy()
    expect(screen.getByText(/ya están calificando/)).toBeTruthy()
  })

  it('cuando llegan cambios de otra persona lo dice', () => {
    render(<AvisoColaboracion cambioReciente />)

    expect(screen.getByText(/Se cargaron cambios que otra persona acaba de guardar/)).toBeTruthy()
  })
})
