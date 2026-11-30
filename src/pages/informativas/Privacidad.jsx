import DocumentoLegal from '../../components/informativo/DocumentoLegal'
import { EnlaceContacto } from './contactoProyecto'
import { EnlaceExterno } from './enlaceExterno'
import { INSTRUCTORES } from './instructores'
import { FUENTES } from './fuentesOficiales'

const Lista = ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>

export default function Privacidad() {
  return (
    <DocumentoLegal
      titulo="Privacidad y datos personales"
      introduccion="Qué datos trata SPGTH, para qué, quién puede verlos, cómo consultarlos o reclamar y qué significa borrar, inactivar o suprimir."
      secciones={[
        {
          id: 'contacto',
          titulo: 'Contacto para consultas sobre tus datos',
          children: <p>SPGTH es un proyecto académico de simulación. Las consultas, reclamos y solicitudes sobre tus datos se reciben en <EnlaceContacto />. Tras la entrega del sistema, los instructores {INSTRUCTORES} administrarán ese correo y atenderán las solicitudes.</p>,
        },
        {
          id: 'datos',
          titulo: 'Qué datos se tratan',
          children: (
            <>
              <Lista>
                <li><strong>Tu cuenta</strong>: nombre, correo, contraseña, rol y ficha. La contraseña no se guarda tal cual, sino como una huella que no permite recuperarla.</li>
                <li><strong>Acceso con Google</strong> (opcional): nombre, correo e identificador de tu cuenta de Google.</li>
                <li><strong>Datos de cada postulación</strong>: nombres y apellidos, tipo y número de documento, fecha de nacimiento, sexo, teléfono, departamento y municipio, dirección (opcional) y nivel de formación.</li>
                <li><strong>Tu autorización</strong>: la fecha y la hora en que la diste por primera vez en cada postulación.</li>
                <li><strong>Si tienes 16 o 17 años</strong>: también el nombre, tipo y número de documento, teléfono, correo electrónico y parentesco de tu representante legal; si quieres, su teléfono alterno y su residencia; y tu declaración de que conoce tu postulación.</li>
                <li><strong>Documentos</strong>: los PDF que cargas (identidad, hoja de vida y certificados) y tus habilidades con sus certificados.</li>
                <li><strong>Evaluación y selección</strong>: resultados y observaciones, notas de entrevista y prueba técnica, citaciones, decisiones y el resultado publicado.</li>
                <li><strong>Datos técnicos</strong>: dirección IP y navegador de tus sesiones, y tus notificaciones.</li>
              </Lista>
              <p>En SPGTH pueden aparecer documentos reales y ficticios; la aplicación los trata igual. Te pedimos usar datos y documentos de práctica (ficticios); si subes documentos reales, los tratamos con el mismo cuidado.</p>
            </>
          ),
        },
        {
          id: 'para-que',
          titulo: 'Para qué se usan',
          children: <p>Para que el simulador funcione: crear tu cuenta, permitirte postularte, evaluar tus documentos, seleccionar candidatos, citarte, publicar tu resultado y avisarte de lo que ocurre con tu postulación, incluidas las rectificaciones de un resultado ya publicado. Los datos que declaras al postularte se usan para ese proceso de selección.</p>,
        },
        {
          id: 'quien-ve',
          titulo: 'Quién puede ver tus datos',
          children: (
            <>
              <Lista>
                <li><strong>Tú</strong>: tus postulaciones, datos personales, documentos, evaluaciones, citaciones, resultado y notificaciones.</li>
                <li><strong>Tus datos personales y los de tu representante</strong>: además de ti, solo en lectura y una vez enviada o retirada la postulación (no en borrador), los ven quienes tienen permiso de revisión de documentos, dentro de la ficha de la convocatoria: el super administrador (todas las fichas), los instructores (sus fichas) y los aprendices autorizados (subrol general o evaluador). Se muestran en la revisión de documentos y en la evaluación individual.</li>
                <li><strong>Evaluación</strong>: quienes evalúan ven los resultados y la información de cada postulación necesaria para evaluarla.</li>
                <li><strong>Selección</strong>: el super administrador, los instructores, los aprendices con subrol general y los seleccionadores ven el nombre del aspirante, su estado y cumplimiento documental, resultados, notas, citaciones y decisiones. Esa pantalla no muestra tus datos de contacto ni los de tu representante.</li>
                <li><strong>Almacenamiento</strong>: muestra cuántos documentos hay y cuánto espacio ocupan, por ficha. El super administrador lo ve de todas las fichas y puede borrar documentos; el instructor, de sus fichas y con el mismo permiso de borrado; los aprendices con subrol general lo ven en solo lectura, en su ficha. El uso de la base de datos solo lo ve el super administrador.</li>
                <li><strong>Gestión de usuarios</strong>: el super administrador ve todas las cuentas y el instructor las de sus fichas: nombre, correo, rol, ficha y si la cuenta está activa.</li>
              </Lista>
              <p>Fuera de su alcance de ficha, una postulación o un documento aparece como «no encontrado».</p>
            </>
          ),
        },
        {
          id: 'menores',
          titulo: 'Personas menores de edad',
          children: (
            <>
              <p>La edad mínima para postularse hoy es de 16 años; con menos, el sistema no deja continuar. Si tienes 16 o 17 años, la postulación exige los datos de tu representante legal (nombre, tipo y número de documento, teléfono, correo y parentesco) y que declares que conoce tu postulación. Debe ser una persona mayor de edad: no se acepta la tarjeta de identidad como su documento.</p>
              <p>SPGTH registra esos datos y tu declaración. No obtiene ni comprueba una autorización del representante: no se sube ningún documento suyo y el sistema no verifica su identidad ni que realmente conozca la postulación. Tu declaración no equivale a una autorización comprobada del representante legal.</p>
              <p>Para tratar datos de menores, el <EnlaceExterno href={FUENTES.decreto1074}>Decreto 1074 de 2015 (artículo 2.2.2.25.2.9)</EnlaceExterno> fija condiciones especiales, entre ellas que el representante legal otorgue la autorización.</p>
            </>
          ),
        },
        {
          id: 'autorizacion',
          titulo: 'Autorización',
          children: (
            <>
              <p>El formulario de datos personales incluye una casilla para autorizar el tratamiento de tus datos en ese proceso de selección (Ley 1581 de 2012). No hay botón de guardar: cuando el formulario está completo, tus datos y la casilla se guardan solos. Sin esa autorización no puedes enviar la postulación.</p>
              <p>El sistema registra la fecha y la hora en que diste la autorización. Una vez registrada, la casilla queda marcada y no se puede desmarcar desde el formulario. Para revocarla, escribe por correo (ver «Consultas, reclamos y revocatoria»): la aplicación no lo hace por tu cuenta.</p>
              <p>Si eres menor de edad, la casilla la marcas tú; en «Personas menores de edad» está lo que se registra de tu representante.</p>
            </>
          ),
        },
        {
          id: 'derechos',
          titulo: 'Tus derechos',
          children: (
            <>
              <p>Puedes pedir conocer los datos que tenemos sobre ti, actualizarlos o corregirlos, pedir prueba de la autorización que diste, saber cómo se usan tus datos y acceder a ellos sin costo. Cuando la ley lo permita, también puedes pedir la supresión de tus datos o revocar tu autorización. Si eres menor de edad, tu representante legal puede presentar la solicitud por ti.</p>
              <p>Las reglas completas están en la <EnlaceExterno href={FUENTES.ley1581}>Ley 1581 de 2012</EnlaceExterno> y en el <EnlaceExterno href={FUENTES.decreto1074}>Decreto 1074 de 2015</EnlaceExterno>, que reúne sus decretos reglamentarios. Consulta siempre el texto vigente en esas fuentes.</p>
            </>
          ),
        },
        {
          id: 'consultas',
          titulo: 'Consultas, reclamos y revocatoria',
          children: (
            <>
              <p>Escribe a <EnlaceContacto /> indicando tu nombre completo, el correo de tu cuenta y qué quieres consultar, corregir, suprimir o revocar. Para un reclamo, agrega la descripción de los hechos y una dirección donde recibir respuesta; si quieres, adjunta los documentos que quieras hacer valer.</p>
              <Lista>
                <li><strong>Consulta</strong> (conocer tus datos): se responde en un máximo de 10 días hábiles desde que se recibe. Si no es posible, se te informa el motivo y la nueva fecha, que no puede pasar de 5 días hábiles más (Ley 1581, artículo 14).</li>
                <li><strong>Reclamo</strong> (corregir, actualizar, suprimir o revocar): se responde en un máximo de 15 días hábiles desde el día siguiente a su recibo, ampliables hasta 8 días hábiles más con aviso del motivo y la fecha (artículo 15).</li>
                <li>Si el reclamo está incompleto, se te pedirá completarlo dentro de los 5 días siguientes a su recibo. Si pasan 2 meses desde ese requerimiento sin que presentes la información, se entiende que desististe (artículo 15).</li>
              </Lista>
              <p>Si ya agotaste ese trámite y no estás de acuerdo con la respuesta, o no la recibiste, puedes presentar una queja ante la <EnlaceExterno href={FUENTES.sic}>Superintendencia de Industria y Comercio</EnlaceExterno>. No puedes acudir a ella antes de agotar la consulta o el reclamo ante quien trata tus datos (artículo 16).</p>
            </>
          ),
        },
        {
          id: 'borrar',
          titulo: 'Borrar archivos, inactivar cuentas y suprimir datos',
          children: (
            <>
              <p>Son tres cosas distintas:</p>
              <Lista>
                <li><strong>Borrar archivos</strong>: quita un documento cargado. Tú puedes borrar tus documentos opcionales y adicionales; los obligatorios solo los reemplazas. Desde Almacenamiento, el super administrador y el instructor (en sus fichas) pueden borrar también los obligatorios. Los demás datos de la postulación siguen ahí.</li>
                <li><strong>Inactivar una cuenta</strong>: la administración puede hacerlo cuando ya no sea necesaria; la persona deja de poder entrar y su sesión se cierra, pero sus datos y documentos no se borran.</li>
                <li><strong>Suprimir datos personales</strong>: es una solicitud tuya, por correo, que se atiende como un reclamo (ver arriba). La aplicación no tiene una función que borre de una vez todos los datos de una persona ni una opción para pedirlo desde tu cuenta: la administración atiende la solicitud con las funciones existentes, y la ley puede limitar la supresión en algunos casos.</li>
              </Lista>
            </>
          ),
        },
        {
          id: 'conservacion',
          titulo: 'Conservación',
          children: (
            <>
              <p>Tus datos se conservan para las finalidades académicas y de consulta del proceso, y la administración revisará si siguen siendo necesarios. No hay un plazo fijo y SPGTH no elimina cuentas ni documentos de forma automática.</p>
              <p>Cuando ya no sean necesarios, la administración puede inactivar cuentas y borrar documentos con las funciones existentes: son las tres cosas distintas de la sección anterior.</p>
            </>
          ),
        },
        {
          id: 'servicios',
          titulo: 'Proveedores y servicios externos',
          children: (
            <>
              <Lista>
                <li><strong>Vercel</strong>: aloja y sirve la aplicación web (lo que ves en el navegador) y reenvía tus peticiones a la API.</li>
                <li><strong>Render</strong>: ejecuta el servidor (la API) que procesa tus datos y tus peticiones.</li>
                <li><strong>Supabase</strong>: guarda la base de datos (cuentas, postulaciones, datos personales, evaluación, selección y notificaciones).</li>
                <li><strong>Cloudflare R2</strong>: guarda los archivos PDF que cargas.</li>
                <li><strong>Google</strong>: el acceso opcional con tu cuenta y la tipografía de la aplicación, que se descarga de sus servidores al abrir SPGTH (así pueden ver tu dirección IP).</li>
                <li><strong>Correo electrónico</strong>: se usa un servicio de envío para los códigos de verificación.</li>
              </Lista>
              <p>Los servidores de estos servicios pueden estar fuera de Colombia. Lo que se guarda en tu navegador está en la página de Cookies.</p>
            </>
          ),
        },
        {
          id: 'medidas',
          titulo: 'Cómo se protegen los datos en la aplicación',
          children: (
            <Lista>
              <li>Las contraseñas y los códigos de verificación se guardan como huellas, no en texto legible.</li>
              <li>Los códigos de verificación vencen a los 10 minutos, admiten 3 intentos y sirven una sola vez.</li>
              <li>Hay protección contra peticiones falsas en la sesión y límites de intentos para el inicio de sesión y los códigos.</li>
              <li>Los documentos y los datos personales solo se entregan a quien tiene el permiso y el alcance de ficha correspondientes.</li>
            </Lista>
          ),
        },
      ]}
    />
  )
}
