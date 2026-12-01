import Boton from './Boton'
import Icono from './Icono'

// Piezas del panel de filtros plegable en móvil (el estado vive en useFiltrosDesplegables). Solo se ven en un contenedor angosto;
// el contenedor de la pantalla debe ser un @container.

// Botón «Filtros» con la cantidad de filtros aplicados. Va al lado del buscador.
export function BotonFiltros({ abierto, alternar, idPanel, cantidad }) {
  return (
    <Boton
      type="button"
      variante="contorno"
      tamano="tactil"
      aria-expanded={abierto}
      aria-controls={idPanel}
      onClick={alternar}
      className="shrink-0 @min-[640px]:hidden"
    >
      <Icono nombre="filtro" className="size-5 shrink-0" />
      Filtros
      {cantidad > 0 && (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-sena-oscuro px-1.5 text-xs text-white dark:bg-sena-acento dark:text-sena-noche">
          <span className="sr-only">Aplicados: </span>
          {cantidad}
        </span>
      )}
    </Boton>
  )
}

// Un chip por filtro aplicado, para ver qué filtra la lista sin abrir el panel y quitarlo con un toque. Solo en angosto y con el
// panel cerrado (abierto, los propios controles muestran los valores). `activos`: [{ clave, texto, quitar }].
export function FiltrosActivos({ activos, abierto }) {
  if (abierto || activos.length === 0) return null
  return (
    <ul aria-label="Filtros aplicados" className="flex flex-wrap gap-x-2 @min-[640px]:hidden">
      {activos.map((f) => (
        <li key={f.clave}>
          <button
            type="button"
            onClick={f.quitar}
            aria-label={`Quitar el filtro ${f.texto}`}
            className="group inline-flex min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sena"
          >
            <span className="inline-flex h-8 max-w-64 items-center gap-1.5 rounded-full border border-sena-azul/40 bg-sena-cielo/30 pl-3 pr-2 text-xs font-medium text-sena-azul group-active:scale-[0.97] dark:border-sena-texto-suave/50 dark:bg-sena-superficie-alta dark:text-sena-texto">
              <span className="truncate">{f.texto}</span>
              <Icono nombre="cerrar" className="size-3.5 shrink-0" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
