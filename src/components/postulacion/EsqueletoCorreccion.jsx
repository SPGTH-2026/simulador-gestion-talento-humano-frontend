import { CLASE_TARJETA } from '../../lib/estilos'
import { CargaInicial, Hueco } from '../ui/Esqueleto'
import { DisposicionCorreccion } from './CorreccionDocumentos'

// Esqueleto de Corregir documentos mientras llega la ronda: usa la MISMA disposición de dos columnas que la pantalla real
// (resumen a un lado; observaciones, documentos y envío en la principal) para que nada salte al llegar los datos.
function Documento() {
  return (
    <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <Hueco className="h-3.5 w-1/2" />
        <Hueco className="h-5 w-40 rounded-full" />
        <Hueco className="h-2.5 w-1/3" />
      </div>
      <Hueco className="h-11 w-full rounded-lg sm:w-32" />
    </li>
  )
}

export default function EsqueletoCorreccion({ texto }) {
  return (
    <CargaInicial texto={texto}>
      <DisposicionCorreccion
        lateral={
          <div className={`${CLASE_TARJETA} flex flex-col gap-3 p-4`}>
            <div className="flex items-center justify-between gap-3">
              <Hueco className="h-4 w-24" />
              <Hueco className="h-5 w-16 rounded-full" />
            </div>
            <Hueco className="h-3.5 w-4/5" />
            <Hueco className="h-3 w-1/2" />
            <Hueco className="h-2 w-full rounded-full" />
          </div>
        }
      >
        <div className={`${CLASE_TARJETA} flex flex-col gap-2 p-4`}>
          <Hueco className="h-4 w-1/3" />
          <Hueco className="h-3 w-full" />
          <Hueco className="h-3 w-3/4" />
        </div>
        <div className={`${CLASE_TARJETA} flex flex-col gap-3 p-4`}>
          <Hueco className="h-4 w-1/3" />
          <Hueco className="h-14 w-full rounded-lg" />
          <ul className="divide-y divide-sena-linea/70 dark:divide-sena-borde/50">
            <Documento />
            <Documento />
          </ul>
        </div>
        <div className={`${CLASE_TARJETA} flex flex-col gap-3 p-4`}>
          <Hueco className="h-4 w-1/3" />
          <Hueco className="h-3 w-2/3" />
          <Hueco className="h-11 w-40 rounded-lg" />
        </div>
      </DisposicionCorreccion>
    </CargaInicial>
  )
}
