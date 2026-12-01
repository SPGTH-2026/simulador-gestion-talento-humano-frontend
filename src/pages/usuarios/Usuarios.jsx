import { useUsuarios } from './useUsuarios'
import { SUBROLES } from './constantesUsuarios'
import Boton from '../../components/ui/Boton'
import Paginacion from '../../components/ui/Paginacion'
import FilasCargandoUsuarios from './FilasCargandoUsuarios'
import FiltrosUsuarios from './FiltrosUsuarios'
import FilaUsuario, { ANCHA } from './FilaUsuario'
import EstadoVacio from '../../components/ui/EstadoVacio'
import { MensajeError, MensajeExito } from '../../components/ui/Mensaje'
import Tarjeta from '../../components/ui/Tarjeta'
import { CLASE_INPUT, CLASE_LABEL, CLASE_TABLA, CLASE_TBODY, CLASE_TD, CLASE_TH, CLASE_THEAD, CLASE_TITULO_PAGINA } from '../../lib/estilos'

export default function Usuarios() {
  const ctx = useUsuarios()
  const { alternarActivo, cargando, editandoId, empezarEdicion, error, errorFichas, errorLista, errores, exito, fichas, form, guardando, guardar, meta, pagina, rolesPermitidos, setEditandoId, setForm, setIntento, setPagina, user, usuarios } = ctx
  return (
    <div className="flex flex-col gap-4">
      <h1 className={CLASE_TITULO_PAGINA}>Usuarios y Roles</h1>

      <FiltrosUsuarios ctx={ctx} />

      {error && <MensajeError>{error}</MensajeError>}
      {errorLista && <MensajeError>{errorLista}</MensajeError>}
      {errorFichas && (
        <MensajeError>No se pudieron cargar las fichas del filtro. {errorFichas}</MensajeError>
      )}
      {(errorLista || errorFichas) && (
        <div>
          <Boton variante="contorno" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </Boton>
        </div>
      )}
      {exito && <MensajeExito>{exito}</MensajeExito>}

      <Tarjeta className="@container overflow-x-auto">
        <table className={CLASE_TABLA}>
          <thead className={CLASE_THEAD}>
            <tr>
              <th className={CLASE_TH}>Usuario</th>
              <th className={`${ANCHA} ${CLASE_TH}`}>Rol</th>
              <th className={`${ANCHA} ${CLASE_TH}`}>Subrol</th>
              <th className={`${ANCHA} ${CLASE_TH}`}>Ficha</th>
              <th className={`${ANCHA} ${CLASE_TH}`}>Estado</th>
              <th className={`${CLASE_TH} text-center`}>Acciones</th>
            </tr>
          </thead>
          <tbody className={CLASE_TBODY}>
            {cargando && <FilasCargandoUsuarios />}

            {!cargando && usuarios.length === 0 && (
              <tr>
                <td colSpan="6">
                  <EstadoVacio>No hay usuarios que coincidan con los filtros.</EstadoVacio>
                </td>
              </tr>
            )}

            {!cargando &&
              // El orden por rol lo da el servidor: ordenar aquí solo la página actual mezclaba roles entre páginas.
              usuarios.map((u) =>
                  editandoId === u.id ? (
                    <tr key={u.id} className="bg-sena-cielo/30 dark:bg-sena-superficie-alta/30">
                      <td colSpan="6" className={CLASE_TD}>
                        <form
                          onSubmit={guardar}
                          className="flex flex-wrap items-end gap-3 rounded-md border border-sena/30 p-3 dark:border-sena-borde"
                        >
                          <label className={CLASE_LABEL}>
                            Rol
                            <select
                              value={form.role}
                              onChange={(e) => setForm({ ...form, role: e.target.value })}
                              className={CLASE_INPUT}
                            >
                              {rolesPermitidos.map((r) => (
                                <option key={r.valor} value={r.valor}>
                                  {r.etiqueta}
                                </option>
                              ))}
                            </select>
                            {errores.role && <span className="text-xs text-peligro">{errores.role}</span>}
                          </label>

                          {form.role === 'aprendiz' && (
                            <label className={CLASE_LABEL}>
                              Subrol
                              <select
                                value={form.subrole}
                                onChange={(e) => setForm({ ...form, subrole: e.target.value })}
                                className={CLASE_INPUT}
                              >
                                {SUBROLES.map((s) => (
                                  <option key={s.valor} value={s.valor}>
                                    {s.etiqueta}
                                  </option>
                                ))}
                              </select>
                              {errores.subrole && (
                                <span className="text-xs text-peligro">{errores.subrole}</span>
                              )}
                            </label>
                          )}

                          {(form.role === 'aprendiz' || form.role === 'aspirante') && (
                            <label className={CLASE_LABEL}>
                              Ficha
                              <select
                                value={form.ficha_id}
                                onChange={(e) => setForm({ ...form, ficha_id: e.target.value })}
                                className={CLASE_INPUT}
                              >
                                <option value="">— Sin ficha —</option>
                                {fichas.map((f) => (
                                  <option key={f.id} value={f.id}>
                                    {f.codigo} · {f.nombre_programa}
                                  </option>
                                ))}
                              </select>
                              {errores.ficha_id && (
                                <span className="text-xs text-peligro">{errores.ficha_id}</span>
                              )}
                            </label>
                          )}

                          {form.role === 'instructor' && (
                            <fieldset className="flex flex-col gap-2 text-sm text-sena-azul dark:text-sena-texto">
                              <legend className="font-medium">Fichas del instructor (opcional)</legend>
                              <p className="text-xs text-sena-texto-suave">
                                Si no le asignas ninguna, el instructor crea su propia ficha desde la sección Fichas.
                              </p>
                              {fichas.map((f) => (
                                <label key={f.id} className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={form.fichas.includes(String(f.id))}
                                    onChange={(e) =>
                                      setForm({
                                        ...form,
                                        fichas: e.target.checked
                                          ? [...form.fichas, String(f.id)]
                                          : form.fichas.filter((x) => x !== String(f.id)),
                                      })
                                    }
                                  />
                                  {f.codigo} · {f.nombre_programa}
                                </label>
                              ))}
                              {errores.fichas && <span className="text-xs text-peligro">{errores.fichas}</span>}
                            </fieldset>
                          )}

                          <label className="flex items-center gap-2 pb-2 text-sm font-medium text-sena-azul dark:text-sena-texto">
                            <input
                              type="checkbox"
                              checked={form.active}
                              onChange={(e) => setForm({ ...form, active: e.target.checked })}
                              className="h-4 w-4 accent-sena"
                            />
                            Activo
                          </label>

                          <div className="ml-auto flex gap-2">
                            <Boton variante="contorno" onClick={() => setEditandoId(null)}>
                              Cancelar
                            </Boton>
                            <Boton type="submit" disabled={guardando}>
                              {guardando ? 'Guardando...' : 'Guardar'}
                            </Boton>
                          </div>
                        </form>
                      </td>
                    </tr>
                  ) : (
                    <FilaUsuario key={u.id} u={u} user={user} onEditar={empezarEdicion} onAlternar={alternarActivo} />
                  ),
                )}
          </tbody>
        </table>
      </Tarjeta>

      <Paginacion
        meta={meta}
        singular="usuario"
        plural="usuarios"
        etiqueta="Paginación de usuarios"
        ocupado={meta.current_page !== pagina}
        onPagina={setPagina}
        className="px-1"
      />
    </div>
  )
}
