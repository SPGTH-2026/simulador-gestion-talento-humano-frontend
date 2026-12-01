import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import CampoBusqueda from '../../components/ui/CampoBusqueda'
import { BotonFiltros, FiltrosActivos } from '../../components/ui/FiltrosDesplegables'
import Icono from '../../components/ui/Icono'
import useFiltrosDesplegables, { clasePanel } from '../../hooks/useFiltrosDesplegables'
import { CLASE_CAMPO } from '../../lib/estilos'

// Mismo bloque de filtros que Convocatorias: buscador con lupa y, debajo, los selectores con su etiqueta y «Limpiar filtros» cuando hay
// alguno activo. En móvil se ve solo el buscador y el botón «Filtros» (con la cantidad aplicada); los filtros aplicados se resumen en chips.
export default function FiltrosUsuarios({ ctx }) {
  const { fichas, filtroFicha, filtroRol, hayFiltros, limpiarFiltros, rolesPermitidos, setFiltroFicha, setFiltroRol, setPagina, setTermino, termino } = ctx
  const panel = useFiltrosDesplegables()
  const quitar = (poner) => () => {
    poner('')
    setPagina(1)
  }
  const rol = rolesPermitidos.find((r) => r.valor === filtroRol)
  const ficha = fichas.find((f) => String(f.id) === String(filtroFicha))
  const activos = [
    filtroRol && { clave: 'rol', texto: `Rol: ${rol?.etiqueta ?? filtroRol}`, quitar: quitar(setFiltroRol) },
    filtroFicha && { clave: 'ficha', texto: `Ficha ${ficha?.codigo ?? filtroFicha}`, quitar: quitar(setFiltroFicha) },
  ].filter(Boolean)

  return (
    <div className="@container">
      <div role="search" aria-label="Filtrar usuarios" className="flex flex-col gap-3">
        <div className="flex items-end gap-2">
          <Campo etiqueta="Buscar por nombre o correo" className="min-w-0 flex-1">
            <CampoBusqueda placeholder="Escribe para buscar…" value={termino} onChange={(e) => setTermino(e.target.value)} />
          </Campo>
          <BotonFiltros {...panel} cantidad={activos.length} />
        </div>

        <div id={panel.idPanel} className={clasePanel(panel.abierto, 'block')}>
          <div className="flex flex-col gap-3 @min-[640px]:flex-row @min-[640px]:flex-wrap @min-[640px]:items-end">
            <Campo etiqueta="Rol" className="@min-[640px]:w-52 @min-[640px]:shrink-0">
              <select
                value={filtroRol}
                onChange={(e) => {
                  setFiltroRol(e.target.value)
                  setPagina(1)
                }}
                className={CLASE_CAMPO}
              >
                <option value="">Todos los roles</option>
                {rolesPermitidos.map((r) => (
                  <option key={r.valor} value={r.valor}>
                    {r.etiqueta}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo etiqueta="Ficha" className="@min-[640px]:w-72 @min-[640px]:shrink-0">
              <select
                value={filtroFicha}
                onChange={(e) => {
                  setFiltroFicha(e.target.value)
                  setPagina(1)
                }}
                className={CLASE_CAMPO}
              >
                <option value="">Todas las fichas</option>
                {fichas.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.codigo} · {f.nombre_programa}
                  </option>
                ))}
              </select>
            </Campo>

            {hayFiltros && (
              <Boton variante="contorno" tamano="flexible" onClick={limpiarFiltros} className="@min-[640px]:shrink-0">
                <Icono nombre="cerrar" className="size-5 shrink-0" />
                Limpiar filtros
              </Boton>
            )}
          </div>
        </div>
        <FiltrosActivos activos={activos} abierto={panel.abierto} />
      </div>
    </div>
  )
}
