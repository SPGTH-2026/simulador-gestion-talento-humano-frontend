import { CargaInicial, Hueco } from '../../components/ui/Esqueleto'
import { CLASE_TARJETA } from '../../lib/estilos'

// Esqueleto del portafolio de un aspirante con la forma de la pantalla: el título «Portafolio de …» con su línea de correo y ficha (el «Volver al listado»
// ya es real y lo pone la pantalla) y las tarjetas de postulación: etiquetas de estado, nombre y código de la convocatoria con «Ver documentos» a la
// derecha, el indicador de documentos con su barra y la línea de fecha, documentos y skills.
export default function EsqueletoPortafolio({ n = 2 }) {
  return (
    <CargaInicial texto="Cargando portafolio…">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Hueco className="h-8 w-1/2" />
          <Hueco className="h-4 w-1/3" />
        </div>
        <div className="flex flex-col gap-4">
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={`${CLASE_TARJETA} flex flex-col gap-3 p-4`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Hueco className="h-5 w-24 rounded-full" />
                    <Hueco className="h-5 w-36 rounded-full" />
                  </div>
                  <Hueco className="h-4 w-2/3" />
                  <Hueco className="h-3.5 w-24" />
                </div>
                <Hueco className="h-11 w-full shrink-0 rounded-lg sm:w-40" />
              </div>
              <div className="flex flex-col gap-2">
                <Hueco className="h-3.5 w-48" />
                <Hueco className="h-1.5 w-full rounded-full" />
              </div>
              <Hueco className="h-3 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </CargaInicial>
  )
}
