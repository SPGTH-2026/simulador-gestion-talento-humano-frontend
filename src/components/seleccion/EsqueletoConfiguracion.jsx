import { CargaInicial, Hueco } from '../ui/Esqueleto'
import { CLASE_CAJA_SUAVE, CLASE_TARJETA_PLANA } from '../../lib/estilos'

// Esqueleto de la pestaña «Configuración» de Preselección, con la forma de PanelConfiguracion: UNA tarjeta con la fila del estado («Pendiente de
// configurar» y «Actualizada por …»), el aviso del paso siguiente, «Actividades presenciales» con sus cuatro opciones en dos columnas (una desde
// que el contenedor mide menos de 520 px) y el botón de guardar. No se dibujan los pesos: solo existen con «Entrevista y prueba técnica».
export default function EsqueletoConfiguracion() {
  return (
    <CargaInicial texto="Cargando configuración…">
      <div className={`${CLASE_TARJETA_PLANA} flex flex-col gap-5 p-4 @min-[600px]:p-5`}>
        <div className="flex flex-wrap items-center gap-3">
          <Hueco className="h-5 w-32 rounded-full" />
          <Hueco className="h-3 w-48" />
        </div>

        <div className={`${CLASE_CAJA_SUAVE} flex flex-col gap-2 p-4`}>
          <Hueco className="h-3.5 w-40" />
          <Hueco className="h-3 w-full" />
          <Hueco className="h-3 w-2/3" />
        </div>

        <div className="flex flex-col gap-3">
          <Hueco className="mb-1 h-4 w-44" />
          <div className="grid gap-3 @min-[520px]:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex min-h-11 items-start gap-3 rounded-xl border border-sena-linea/80 p-3 dark:border-sena-borde/60">
                <Hueco className="mt-1 size-4 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Hueco className="h-3.5 w-2/5" />
                  <Hueco className="h-3 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <Hueco className="h-11 w-48 rounded-lg" />
      </div>
    </CargaInicial>
  )
}
