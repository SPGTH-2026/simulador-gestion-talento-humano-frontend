import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LayoutInformativo from '../../layouts/LayoutInformativo'
import AcercaDe from './AcercaDe'
import Terminos from './Terminos'
import Privacidad from './Privacidad'
import Cookies from './Cookies'

// Contenido de las páginas informativas: lo que dicen y lo que NO deben decir (contradicciones, datos deducidos, promesas). La puerta de
// activación, el índice y los accesos se prueban en PaginasInformativas.test.jsx.
vi.mock('../../auth/useAuth', () => ({
  useAuth: () => ({ user: null, authResolved: true, errorRed: '', can: () => false }),
}))

afterEach(cleanup)
beforeEach(() => {
  window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
})

const PAGINAS = { '/acerca-de': AcercaDe, '/terminos': Terminos, '/privacidad': Privacidad, '/cookies': Cookies }

function abrirPagina(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route element={<LayoutInformativo />}>
          {Object.entries(PAGINAS).map(([r, Pagina]) => (
            <Route key={r} path={r} element={<Pagina />} />
          ))}
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('contenido de las páginas informativas', () => {
  it('Términos: edad mínima actual, sin contradicción sobre la contratación y el recorrido hasta el resultado publicado', async () => {
    abrirPagina('/terminos')
    await screen.findByRole('heading', { level: 1, name: 'Términos de uso' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/personas de 16 años o más/)
    expect(texto).toMatch(/no obtiene ni comprueba una autorización del representante/)
    // Sin contratación real no hay firma «al contratar»: esa promesa no existe.
    expect(texto).not.toMatch(/al contratar|momento de la contratación|se firma en persona/i)
    expect(texto).toMatch(/publica los resultados/)
    expect(texto).toMatch(/resultado ya publicado puede rectificarse/)
    expect(texto).toMatch(/Al cerrarse la convocatoria ya no se rectifica/)
  })

  it('Privacidad: guardado automático, fecha de autorización, revocatoria por correo y sin aceptación versionada', async () => {
    abrirPagina('/privacidad')
    await screen.findByRole('heading', { level: 1, name: 'Privacidad y datos personales' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/tus datos y la casilla se guardan solos/)
    expect(texto).toMatch(/registra la fecha y la hora en que diste la autorización/)
    expect(texto).toMatch(/no se puede desmarcar desde el formulario/)
    expect(texto).toMatch(/Para revocarla, escribe por correo/)
    // Los detalles técnicos (tiempos, versiones) no van al texto público.
    expect(texto).not.toMatch(/medio segundo|500 ?ms|versión de estos textos|versionad/i)
    expect(texto).not.toMatch(/al contratar|momento de la contratación|se firma en persona/i)
  })

  it('Privacidad: consultas y reclamos con los plazos de la Ley 1581 y fuentes oficiales que se abren en otra pestaña', async () => {
    abrirPagina('/privacidad')
    await screen.findByRole('heading', { level: 1, name: 'Privacidad y datos personales' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/máximo de 10 días hábiles/)
    expect(texto).toMatch(/no puede pasar de 5 días hábiles más/)
    expect(texto).toMatch(/máximo de 15 días hábiles/)
    expect(texto).toMatch(/hasta 8 días hábiles más/)
    // El requerimiento de completar el reclamo lo hace quien trata los datos, no es un plazo impuesto al solicitante.
    expect(texto).toMatch(/se te pedirá completarlo dentro de los 5 días siguientes a su recibo/)
    expect(texto).toMatch(/2 meses desde ese requerimiento/)
    expect(texto).not.toMatch(/tienes 5 días/)
    // Los documentos de soporte no son obligatorios en todos los reclamos.
    expect(texto).toMatch(/si quieres, adjunta los documentos que quieras hacer valer/)
    expect(texto).not.toMatch(/y los documentos que lo respalden/)
    expect(texto).toMatch(/No puedes acudir a ella antes de agotar la consulta o el reclamo/)
    const enlaces = screen.getAllByRole('link')
    const hrefs = enlaces.map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(expect.arrayContaining(['https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981', 'https://www.sic.gov.co']))
    for (const a of enlaces.filter((l) => l.getAttribute('href')?.startsWith('https://'))) {
      expect(a.getAttribute('target')).toBe('_blank')
      expect(a.getAttribute('rel')).toContain('noopener')
    }
  })

  it('Privacidad: proveedores conocidos con su función, sin deducir el de correo ni las regiones, y la diferencia entre borrar, inactivar y suprimir', async () => {
    abrirPagina('/privacidad')
    await screen.findByRole('heading', { level: 1, name: 'Privacidad y datos personales' }, { timeout: 15000 })
    const texto = document.body.textContent
    for (const proveedor of ['Vercel', 'Render', 'Supabase', 'Cloudflare R2', 'Google']) expect(texto).toContain(proveedor)
    expect(texto).toMatch(/servidores de estos servicios pueden estar fuera de Colombia/)
    expect(texto).not.toMatch(/no están confirmados|pendiente de confirmar|por confirmar/i)
    // Nada deducido de valores de ejemplo.
    expect(texto).not.toMatch(/Resend|Mailgun|SendGrid|Gmail SMTP|us-east|eu-west|Frankfurt|Virginia/i)
    expect(texto).toMatch(/Borrar archivos/)
    expect(texto).toMatch(/Inactivar una cuenta/)
    expect(texto).toMatch(/Suprimir datos personales/)
    expect(texto).toMatch(/los obligatorios solo los reemplazas/)
    expect(texto).toMatch(/pueden borrar también los obligatorios/)
    expect(texto).toMatch(/Esa pantalla no muestra tus datos de contacto ni los de tu representante/)
    expect(texto).toMatch(/El uso de la base de datos solo lo ve el super administrador/)
    // El aprendiz general no tiene acceso a Almacenamiento.
    expect(texto).toMatch(/Solo lo usan el super administrador, que lo ve de todas las fichas, y los instructores/)
    expect(texto).not.toMatch(/aprendices con subrol general lo ven/)
  })

  it('Cookies: duración, eliminación, consecuencias de bloquear y qué está comprobado frente a la configuración de producción', async () => {
    abrirPagina('/cookies')
    await screen.findByRole('heading', { level: 1, name: 'Cookies' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/Duración: La configuración predeterminada la mantiene 120 minutos/)
    expect(texto).toMatch(/Son valores predeterminados: los que se aplican en producción pueden ser otros/)
    expect(texto).toMatch(/el servidor invalida la sesión: aunque la cookie siga en tu navegador, deja de servir/)
    expect(texto).toMatch(/puede enviarte una nueva/)
    // Sin comprobarlo en producción no se garantizan atributos ni la desaparición de las cookies.
    expect(texto).not.toMatch(/HttpOnly|SameSite|se elimina al cerrar sesión/i)
    expect(texto).toMatch(/Si bloqueas el almacenamiento/)
    expect(texto).toMatch(/impide usar SPGTH: no podrás iniciar sesión/)
    expect(texto).toMatch(/no recuerda el modo claro u oscuro/)
    expect(texto).toMatch(/Valores predeterminados/)
    expect(texto).toMatch(/Los valores que se apliquen en el servidor pueden ser distintos de los predeterminados/)
  })

  it('Acerca de: el recorrido incluye la publicación del resultado y las rectificaciones avisadas', async () => {
    abrirPagina('/acerca-de')
    await screen.findByRole('heading', { level: 1, name: 'Acerca de SPGTH' }, { timeout: 15000 })
    expect(document.body.textContent).toMatch(/las decisiones son internas hasta que se publican/)
    expect(document.body.textContent).toMatch(/si el resultado se rectifica mientras la convocatoria sigue en proceso, se le avisa del cambio/)
  })

  it('Contacto y entrega: el correo lo administran los instructores sin convertirlos en responsables jurídicos; la fecha de entrega solo está en Acerca de', async () => {
    for (const ruta of ['/terminos', '/privacidad']) {
      abrirPagina(ruta)
      await screen.findByRole('heading', { level: 1 }, { timeout: 15000 })
      const texto = document.body.textContent
      expect(texto).toMatch(/Edna Margarita Correa y Jarvison Aguilar Uribe/)
      expect(texto).toMatch(/administrarán ese correo|administrarán el correo de contacto/)
      expect(texto).not.toMatch(/responsable del tratamiento|responsabilidad jurídica|horario|6 de diciembre/i)
      cleanup()
    }
    abrirPagina('/acerca-de')
    await screen.findByRole('heading', { level: 1, name: 'Acerca de SPGTH' }, { timeout: 15000 })
    expect(document.body.textContent).toMatch(/6 de diciembre de 2026/)
    expect(document.body.textContent).toMatch(/la continuidad y las mejoras se coordinarán con quienes lo reciban/)
    // Sin promesas de mantenimiento del equipo que desarrolló el sistema ni de otro grupo.
    expect(document.body.textContent).not.toMatch(/mantenimiento|soporte permanente|otro grupo|equipo desarrollador/i)
  })

  it('Conservación: finalidad académica y de consulta, sin plazo ni eliminación automática, y las tres acciones distintas', async () => {
    abrirPagina('/privacidad')
    await screen.findByRole('heading', { level: 1, name: 'Privacidad y datos personales' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/finalidades académicas y de consulta del proceso, y la administración revisará si siguen siendo necesarios/)
    expect(texto).toMatch(/No hay un plazo fijo y SPGTH no elimina cuentas ni documentos de forma automática/)
    expect(texto).toMatch(/Inactivar una cuenta/)
    expect(texto).toMatch(/no tiene una función que borre de una vez todos los datos de una persona/)
    expect(texto).not.toMatch(/Algunos procesos se conservarán|plazo de conservación definido/)
  })

  it('Confidencialidad y uso académico en Términos y sin frases de trabajo ni contratación futura en ninguna página', async () => {
    abrirPagina('/terminos')
    await screen.findByRole('heading', { level: 1, name: 'Términos de uso' }, { timeout: 15000 })
    const texto = document.body.textContent
    expect(texto).toMatch(/Confidencialidad y uso académico/)
    expect(texto).toMatch(/finalidad académica/)
    expect(texto).toMatch(/Accede solo a la información que corresponde a tus funciones y a tu ficha/)
    expect(texto).toMatch(/No divulgues información de otras personas/)
    expect(texto).toMatch(/No compartas tu contraseña ni los códigos de verificación/)
    cleanup()
    for (const ruta of ['/terminos', '/privacidad', '/cookies', '/acerca-de']) {
      abrirPagina(ruta)
      await screen.findByRole('heading', { level: 1 }, { timeout: 15000 })
      expect(document.body.textContent).not.toMatch(/pendiente de confirm|por confirmar|no están confirmados|por definir|se firma en persona|futura contratación|al contratar/i)
      cleanup()
    }
  })
})
