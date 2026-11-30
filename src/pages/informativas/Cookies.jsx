import DocumentoLegal from '../../components/informativo/DocumentoLegal'
import { EnlaceContacto } from './contactoProyecto'
import { CLASE_CHIP, CLASE_TEXTO_SUAVE } from '../../lib/estilos'

// Cada fila: [nombre, tipo, para qué, duración, cómo se elimina, clase]. La duración dice de dónde sale el dato: lo que viene del código
// de la aplicación y lo que depende de la configuración de producción (que aquí no se conoce) se distinguen en la sección «Qué está comprobado».
const FILAS = [
  ['Cookie de sesión', 'Cookie', 'Mantiene tu sesión iniciada. Es necesaria para entrar.', 'La configuración predeterminada la mantiene 120 minutos aunque cierres el navegador y cierra la sesión tras 15 minutos sin actividad. Son valores predeterminados: los que se aplican en producción pueden ser otros.', 'Al cerrar sesión, al vencer o si se inactiva la cuenta, el servidor invalida la sesión: aunque la cookie siga en tu navegador, deja de servir, y el servidor puede enviarte una nueva cuando vuelvas a usar la aplicación. También puedes borrarla desde los ajustes del navegador; te saca de la sesión.', 'Necesaria'],
  ['XSRF-TOKEN', 'Cookie', 'Protege los formularios y las acciones contra peticiones falsas: la aplicación la reenvía en cada petición. Es necesaria.', 'La entrega el servidor junto con la sesión y por defecto dura lo mismo que ella.', 'Al cerrar sesión el servidor la invalida y puede enviarte una nueva. También puedes borrarla desde los ajustes del navegador.', 'Necesaria'],
  ['spgth-tema', 'Almacenamiento local', 'Recuerda si prefieres el modo claro o el oscuro.', 'No vence: se queda hasta que borres los datos del sitio.', 'Borra los datos del sitio en tu navegador; la aplicación vuelve al modo predeterminado.', 'Preferencia'],
  ['Avance de verificación', 'Almacenamiento de la pestaña', 'Al recuperar la contraseña guarda tu correo y la hora del último envío del código (no el código) para que recargar la página no gaste otro envío.', 'Hasta 10 minutos, que es lo que vale el código, o hasta cerrar la pestaña.', 'Se borra al cerrar la pestaña.', 'Funcional'],
  ['Página, búsqueda y filtros de los listados', 'Almacenamiento de la pestaña', 'Recuerda la página, la búsqueda y los filtros de listados como Selección, Evaluación, Usuarios y Documentos, para que al volver de un detalle sigan como los dejaste.', 'Mientras la pestaña está abierta.', 'Se borran al cerrar la pestaña y los de los listados también al cerrar sesión.', 'Funcional'],
]

const Fila = ({ etiqueta, texto }) => (
  <p className={CLASE_TEXTO_SUAVE}>
    <span className="font-semibold text-slate-700 dark:text-sena-texto">{etiqueta}: </span>
    {texto}
  </p>
)

export default function Cookies() {
  return (
    <DocumentoLegal
      titulo="Cookies"
      introduccion="Qué guarda SPGTH en tu navegador, cuánto dura, cómo borrarlo y qué servicios externos intervienen."
      secciones={[
        {
          id: 'que-se-guarda',
          titulo: 'Qué se guarda en tu navegador',
          children: (
            <ul aria-label="Cookies y almacenamiento del navegador que usa SPGTH" className="flex flex-col divide-y divide-sena-linea/70 dark:divide-sena-borde/50">
              {FILAS.map(([nombre, tipo, uso, duracion, eliminacion, clase]) => (
                <li key={nombre} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                  <p className="font-semibold text-slate-800 [overflow-wrap:anywhere] dark:text-sena-texto">{nombre}</p>
                  <p className="flex flex-wrap gap-2">
                    <span className={CLASE_CHIP}>{tipo}</span>
                    <span className={CLASE_CHIP}>{clase}</span>
                  </p>
                  <p className={CLASE_TEXTO_SUAVE}>{uso}</p>
                  <Fila etiqueta="Duración" texto={duracion} />
                  <Fila etiqueta="Cómo se elimina" texto={eliminacion} />
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: 'bloquear',
          titulo: 'Si bloqueas el almacenamiento',
          children: (
            <>
              <p><strong>Bloquear las cookies necesarias</strong> (la de sesión y XSRF-TOKEN) impide usar SPGTH: no podrás iniciar sesión y, si ya la tenías, cualquier acción que envíe datos será rechazada. No hay una versión de la aplicación que funcione sin ellas.</p>
              <p><strong>Bloquear el almacenamiento local o de la pestaña</strong> no impide usarla: la aplicación sigue funcionando, pero no recuerda el modo claro u oscuro, ni la página y los filtros de los listados, ni el avance de la verificación (podrías gastar un envío de código más al recargar).</p>
            </>
          ),
        },
        {
          id: 'comprobado',
          titulo: 'Valores predeterminados',
          children: (
            <>
              <p>Lo que describe esta página sale del código de la aplicación: qué se guarda, para qué y los valores predeterminados de duración y de inactividad.</p>
              <p>Los valores que se apliquen en el servidor pueden ser distintos de los predeterminados: la duración efectiva, el nombre exacto de la cookie de sesión y sus atributos de seguridad.</p>
            </>
          ),
        },
        {
          id: 'opcionales',
          titulo: 'Análisis y publicidad',
          children: <p>SPGTH no usa cookies de análisis, de publicidad ni de seguimiento de terceros. Por eso no hay un aviso para aceptarlas o rechazarlas.</p>,
        },
        {
          id: 'externos',
          titulo: 'Servicios externos',
          children: (
            <>
              <ul className="list-disc space-y-1 pl-5">
                <li><strong>Google Fonts</strong>: la tipografía se descarga de los servidores de Google al abrir la aplicación, lo que les permite ver la dirección IP de quien visita.</li>
                <li><strong>Acceso con Google</strong>: solo interviene si eliges entrar con tu cuenta de Google.</li>
                <li><strong>Alojamiento, base de datos, archivos y correo</strong>: los servicios que sostienen la aplicación se describen en Privacidad.</li>
              </ul>
              <p>Esos servicios pueden guardar sus propias cookies o registros según sus políticas; SPGTH no los controla.</p>
            </>
          ),
        },
        { id: 'contacto', titulo: 'Contacto', children: <p>Para preguntas sobre esta página escribe a <EnlaceContacto />.</p> },
      ]}
    />
  )
}
