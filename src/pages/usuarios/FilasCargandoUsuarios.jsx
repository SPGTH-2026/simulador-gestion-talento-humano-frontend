import { Hueco } from '../../components/ui/Esqueleto'
import { CLASE_TD } from '../../lib/estilos'

// Filas de esqueleto DENTRO de la tabla de usuarios, con sus seis columnas reales: Usuario (círculo, nombre y correo), Rol, Subrol, Ficha, Estado
// (etiqueta) y Acciones (a la derecha). El aviso para lectores de pantalla va en la primera celda, una sola vez; los huecos son decorativos.
export default function FilasCargandoUsuarios({ filas = 5 }) {
  return Array.from({ length: filas }, (_, i) => (
    <tr key={i} aria-hidden={i === 0 ? undefined : 'true'}>
      <td className={CLASE_TD}>
        {i === 0 && (
          <span role="status" aria-busy="true" className="sr-only">
            Cargando usuarios…
          </span>
        )}
        <div aria-hidden="true" className="flex items-center gap-3">
          <Hueco className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Hueco className="h-3 w-32" />
            <Hueco className="h-2.5 w-44" />
          </div>
        </div>
      </td>
      <td className={CLASE_TD}>
        <Hueco className="h-3 w-20" />
      </td>
      <td className={CLASE_TD}>
        <Hueco className="h-3 w-24" />
      </td>
      <td className={CLASE_TD}>
        <Hueco className="h-3 w-16" />
      </td>
      <td className={CLASE_TD}>
        <Hueco className="h-5 w-16 rounded-full" />
      </td>
      <td className={CLASE_TD}>
        <div className="flex justify-end gap-2">
          <Hueco className="h-9 w-16 rounded-lg" />
          <Hueco className="h-9 w-20 rounded-lg" />
        </div>
      </td>
    </tr>
  ))
}
