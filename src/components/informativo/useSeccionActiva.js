import { useEffect, useState } from 'react'

// Sección del documento que se está leyendo: la última cuyo borde superior ya pasó la cabecera fija. Al llegar al final de la página se marca
// la última (una sección corta, como «Contacto», nunca alcanzaría el borde). Se recalcula al desplazar, al cambiar el tamaño y al montar, así
// que también sigue los saltos del índice y de las anclas.
const DESPLAZAMIENTO = 120

export function useSeccionActiva(ids) {
  const [activa, setActiva] = useState(ids[0] ?? null)
  const clave = ids.join('|')

  useEffect(() => {
    const lista = clave ? clave.split('|') : []

    // Son pocas secciones y solo se hace una lectura de posición por cada una: se calcula en el propio evento (sin esperar un fotograma) y
    // React ignora el cambio si la sección es la misma.
    const calcular = () => {
      let actual = lista[0] ?? null
      for (const id of lista) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= DESPLAZAMIENTO) actual = id
      }
      const alFinal = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (alFinal && lista.length) actual = lista[lista.length - 1]
      setActiva(actual)
    }

    calcular()
    window.addEventListener('scroll', calcular, { passive: true })
    window.addEventListener('resize', calcular)
    return () => {
      window.removeEventListener('scroll', calcular)
      window.removeEventListener('resize', calcular)
    }
  }, [clave])

  return activa
}
