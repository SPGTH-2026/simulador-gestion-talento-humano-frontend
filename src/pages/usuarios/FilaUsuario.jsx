import Boton from '../../components/ui/Boton'
import Etiqueta from '../../components/ui/Etiqueta'
import { CLASE_FILA, CLASE_TD } from '../../lib/estilos'
import { TONOS_ROL, etiquetaRol, etiquetaSubrol } from './constantesUsuarios'

// Columnas secundarias: solo con espacio (contenedor ancho). En angosto, sus datos van como etiquetas bajo el nombre y las acciones se apilan,
// para que la tabla no obligue a desplazarse de lado para llegar a «Cambiar rol» o «Inhabilitar».
export const ANCHA = 'hidden @min-[720px]:table-cell'

export default function FilaUsuario({ u, user, onEditar, onAlternar }) {
  const propia = u.id === user?.id || u.role === 'super_admin'
  return (
    <tr className={CLASE_FILA}>
      <td className={CLASE_TD}>
        <div className="font-semibold text-slate-800 dark:text-sena-texto">{u.name}</div>
        <div className="break-all text-xs text-slate-500 dark:text-sena-texto-suave">{u.email}</div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 @min-[720px]:hidden">
          <Etiqueta tono={TONOS_ROL[u.role] ?? 'neutral'}>{etiquetaRol(u.role)}</Etiqueta>
          {u.subrole && <Etiqueta tono="neutral">{etiquetaSubrol(u.subrole)}</Etiqueta>}
          <Etiqueta tono={u.active ? 'exito' : 'peligro'}>{u.active ? 'Activo' : 'Inactivo'}</Etiqueta>
          {u.ficha && <span className="text-xs text-slate-600 dark:text-sena-texto-suave">Ficha {u.ficha.codigo}</span>}
        </div>
      </td>
      <td className={`${ANCHA} ${CLASE_TD}`}>
        <Etiqueta tono={TONOS_ROL[u.role] ?? 'neutral'}>{etiquetaRol(u.role)}</Etiqueta>
      </td>
      <td className={`${ANCHA} ${CLASE_TD} capitalize text-slate-700 dark:text-sena-texto`}>{u.subrole ? etiquetaSubrol(u.subrole) : '—'}</td>
      <td className={`${ANCHA} ${CLASE_TD} text-slate-700 dark:text-sena-texto`}>{u.ficha ? `${u.ficha.codigo}` : '—'}</td>
      <td className={`${ANCHA} ${CLASE_TD}`}>
        <Etiqueta tono={u.active ? 'exito' : 'peligro'}>{u.active ? 'Activo' : 'Inactivo'}</Etiqueta>
      </td>
      <td className={`${CLASE_TD} text-center`}>
        <div className="flex flex-col items-stretch gap-2 @min-[720px]:flex-row @min-[720px]:justify-center">
          {/* Nadie cambia su propio rol ni se inhabilita a sí mismo: en su fila no hay acciones. */}
          {propia ? (
            <span className="py-1.5 text-xs text-slate-500 dark:text-sena-texto-suave">
              {u.id === user?.id ? 'Tu cuenta' : 'Cuenta de super admin'}
            </span>
          ) : (
            <>
              <Boton variante="contorno" tamano="tactil" onClick={() => onEditar(u)}>
                Cambiar rol
              </Boton>
              <Boton variante={u.active ? 'peligro' : 'contorno'} tamano="tactil" onClick={() => onAlternar(u)}>
                {u.active ? 'Inhabilitar' : 'Reactivar'}
              </Boton>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}
