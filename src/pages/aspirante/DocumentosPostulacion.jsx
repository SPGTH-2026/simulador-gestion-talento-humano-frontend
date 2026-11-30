import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import EtiquetaPostulacion from '../../components/convocatorias/EtiquetaPostulacion'
import BloqueResultadoSeleccion from '../../components/postulacion/BloqueResultadoSeleccion'
import VistaConsultaPostulacion from '../../components/postulacion/VistaConsultaPostulacion'
import { useResultadoSeleccion } from '../../components/postulacion/useResultadoSeleccion'
import { EsqueletoDetalle } from '../../components/ui/Esqueleto'
import PanelDocumentosPostulacion from '../../components/postulacion/PanelDocumentosPostulacion'
import Boton from '../../components/ui/Boton'
import Icono from '../../components/ui/Icono'
import { CLASE_TITULO_PAGINA } from '../../lib/estilos'


// Envoltorio del paso de documentos/skills de UNA postulación propia. Todo el
// contenido vive en PanelDocumentosPostulacion (mismo panel que usa el detalle
// de la convocatoria); aquí solo va el encabezado de la página. El panel es la
// fuente del estado y lo comparte con onEstadoChange para el encabezado.
// soloCorreccion: la ruta de correcciones fija el modo corrección.
export default function DocumentosPostulacion({ soloCorreccion = false }) {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  // Desde "Mis evaluaciones" se abre con ?correccion=1: solo los documentos por corregir.
  const modoCorreccion = soloCorreccion || searchParams.get('correccion') === '1'
  // key: al cambiar de postulación o de modo se re-monta y no se cruza el estado.
  return <Contenido key={`${id}-${modoCorreccion}`} postulacionId={id} modoCorreccion={modoCorreccion} />
}

function Contenido({ postulacionId, modoCorreccion }) {
  const navigate = useNavigate()
  const [estado, setEstado] = useState(null)
  // En la pantalla de corrección no hay resultado que consultar: no se pide.
  const resultado = useResultadoSeleccion(postulacionId, !modoCorreccion)
  // Con resultado publicado la postulación se consulta (historial); antes, o si no participa, sigue el panel de siempre. Mientras
  // se sabe, una sola espera: así no aparece el formulario un instante y luego cambia.
  const consulta = resultado.publicado
  const esperando = !modoCorreccion && resultado.fase === 'cargando'
  // Sin nada que editar (enviada, o convocatoria sin publicar o cerrada) la pantalla es de consulta, igual que con resultado publicado.
  const soloLectura = !modoCorreccion && Boolean(estado?.postulacion?.id) && estado.editable === false

  const alEnviar = () =>
    navigate('/mis-postulaciones', {
      state: {
        exito: `Enviaste tu postulación a "${estado?.convocatoria?.nombre ?? 'la convocatoria'}".`,
      },
    })

  const alEnviarCorreccion = () =>
    navigate('/mis-evaluaciones', {
      state: { exito: 'Enviaste la corrección de tus documentos. El evaluador la revisará.' },
    })

  return (
    <div className={`mx-auto flex w-full flex-col gap-4 ${modoCorreccion ? '' : 'max-w-3xl'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Boton
          variante="fantasma"
          tamano="tactil"
          onClick={() => navigate(modoCorreccion ? '/mis-evaluaciones' : '/mis-postulaciones')}
        >
          <Icono nombre="flechaIzquierda" className="size-4" />
          {modoCorreccion ? 'Mis evaluaciones' : 'Mis postulaciones'}
        </Boton>
        {estado && (
          <EtiquetaPostulacion
            codigo={estado.postulacion?.estado?.codigo}
            nombre={estado.postulacion?.estado?.nombre}
          />
        )}
      </div>

      <div>
        <h1 className={CLASE_TITULO_PAGINA}>
          {modoCorreccion ? 'Corregir documentos' : consulta || soloLectura ? 'Tu postulación' : 'Documentos de la postulación'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-sena-texto-suave">
          {estado ? estado.convocatoria?.nombre : 'Cargando…'}
        </p>
      </div>

      {!modoCorreccion && <BloqueResultadoSeleccion resultado={resultado} convocatoria={estado?.convocatoria?.nombre} />}

      {esperando ? (
        <EsqueletoDetalle texto="Cargando tu postulación…" bloques={2} />
      ) : consulta ? (
        <VistaConsultaPostulacion postulacionId={postulacionId} onEstadoChange={setEstado} />
      ) : (
        <PanelDocumentosPostulacion
          postulacionId={postulacionId}
          onEstadoChange={setEstado}
          onEnviado={alEnviar}
          modoCorreccion={modoCorreccion}
          onCorreccionEnviada={alEnviarCorreccion}
        />
      )}
    </div>
  )
}
