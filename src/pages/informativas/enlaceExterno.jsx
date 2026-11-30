// Enlace a una fuente oficial fuera de SPGTH: se abre en otra pestaña y lo dice para quien usa lector de pantalla.
export function EnlaceExterno({ href, children }) {
  return (
    <a className="font-semibold text-sena-oscuro underline underline-offset-4 dark:text-sena-acento" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (se abre en otra pestaña)</span>
    </a>
  )
}
