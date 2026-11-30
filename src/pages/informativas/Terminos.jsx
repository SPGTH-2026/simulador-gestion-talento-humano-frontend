import { Link } from 'react-router-dom'
import DocumentoLegal from '../../components/informativo/DocumentoLegal'
import { EnlaceContacto } from './contactoProyecto'
import { INSTRUCTORES } from './instructores'

const Lista = ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>
const Enlace = ({ href, children }) => (
  <Link className="font-semibold text-sena-oscuro underline underline-offset-4 dark:text-sena-acento" to={href}>{children}</Link>
)

export default function Terminos() {
  return (
    <DocumentoLegal
      titulo="Términos de uso"
      introduccion="Qué es SPGTH, quién puede participar y cómo funcionan las cuentas, los documentos y el recorrido de una postulación."
      secciones={[
        {
          id: 'que-es',
          titulo: 'Qué es SPGTH',
          children: (
            <>
              <p>SPGTH es un simulador académico de procesos de gestión de talento humano. Recorre una convocatoria hasta la decisión de selección y la publicación de su resultado, sin contratación real: participar no equivale a firmar un contrato de aprendizaje ni de trabajo, y ninguna decisión del simulador crea una vinculación.</p>
              <p>No es un sistema oficial del SENA.</p>
            </>
          ),
        },
        {
          id: 'quien',
          titulo: 'Quién puede participar',
          children: (
            <>
              <p>Pueden participar personas de 16 años o más: con menos edad, el sistema no deja continuar la postulación. La edad se calcula con la fecha de nacimiento que declaras.</p>
              <p>Si tienes 16 o 17 años, la postulación pide además los datos de tu representante legal y que declares que conoce tu postulación. SPGTH guarda esos datos y tu declaración; no obtiene ni comprueba una autorización del representante. Más detalle en <Enlace href="/privacidad">Privacidad</Enlace>, que también explica qué datos se piden y cómo se tratan.</p>
            </>
          ),
        },
        {
          id: 'cuenta',
          titulo: 'Tu cuenta',
          children: (
            <>
              <p>Entras con tu correo y contraseña o, si lo prefieres, con tu cuenta de Google. Si olvidas la contraseña, la recuperas desde «¿Olvidaste tu contraseña?» con un código que llega a tu correo. Por seguridad, la sesión se cierra tras un tiempo sin actividad.</p>
              <p>Lo que puedes ver y hacer depende del rol y de los permisos de tu cuenta. La administración puede activar o inactivar cuentas y cambiar roles. Desde la entrega, los instructores {INSTRUCTORES} usarán el sistema y administrarán el correo de contacto.</p>
            </>
          ),
        },
        {
          id: 'documentos',
          titulo: 'Documentos que cargas',
          children: (
            <>
              <p>Los documentos se cargan en PDF y pueden ser reales o ficticios. Los ven las personas con permiso de revisión, dentro del alcance de cada ficha; también los ven quienes evalúan y seleccionan cuando su etapa lo requiere.</p>
              <p>Tus documentos obligatorios los reemplazas, no los borras; los opcionales y adicionales sí puedes borrarlos. Quien administra el almacenamiento puede borrar documentos de sus fichas, también los obligatorios. Qué significa borrar, desactivar o suprimir está explicado en <Enlace href="/privacidad">Privacidad</Enlace>.</p>
            </>
          ),
        },
        {
          id: 'proceso',
          titulo: 'Qué pasa con tu postulación',
          children: (
            <>
              <Lista>
                <li>Envías tu postulación con tus datos personales, tu autorización y los documentos obligatorios.</li>
                <li>Se evalúan los documentos y, si hace falta, se te pide corregir alguno; en ese caso recibes un aviso.</li>
                <li>Si avanzas, hay preselección, posibles citaciones (también con aviso), notas, un ranking de finalistas y una decisión.</li>
                <li>Las decisiones son internas hasta que quien selecciona publica los resultados de la convocatoria. Desde entonces ves tu resultado en «Mis postulaciones» y en tu postulación, y recibes un aviso.</li>
                <li>Mientras la convocatoria siga en proceso, un resultado ya publicado puede rectificarse: recibes un aviso con tu nuevo resultado. Al cerrarse la convocatoria ya no se rectifica.</li>
              </Lista>
              <p>Todo esto ocurre dentro de la simulación: las decisiones no equivalen a una contratación real.</p>
            </>
          ),
        },
        {
          id: 'confidencialidad',
          titulo: 'Confidencialidad y uso académico',
          children: (
            <Lista>
              <li>Usa SPGTH con finalidad académica: para practicar un proceso de selección, no para decisiones reales de contratación.</li>
              <li>Accede solo a la información que corresponde a tus funciones y a tu ficha.</li>
              <li>No divulgues información de otras personas (postulaciones, documentos, datos de contacto o de un representante) fuera de las actividades autorizadas del simulador.</li>
              <li>No compartas tu contraseña ni los códigos de verificación que llegan a tu correo.</li>
            </Lista>
          ),
        },
        {
          id: 'conservacion',
          titulo: 'Conservación',
          children: (
            <>
              <p>Los datos se conservan para las finalidades académicas y de consulta del proceso, y la administración revisará si siguen siendo necesarios. No hay un plazo fijo, y SPGTH no elimina cuentas ni documentos de forma automática.</p>
              <p>Cuando ya no sean necesarios, la administración puede inactivar cuentas y borrar documentos con las funciones existentes. Qué significa cada cosa, y cómo pedir la supresión de tus datos, está en <Enlace href="/privacidad">Privacidad</Enlace>.</p>
            </>
          ),
        },
        {
          id: 'contacto',
          titulo: 'Contacto',
          children: <p>Si tienes preguntas sobre estos términos escribe a <EnlaceContacto />. Tras la entrega, los instructores {INSTRUCTORES} administrarán ese correo y atenderán las solicitudes.</p>,
        },
      ]}
    />
  )
}
