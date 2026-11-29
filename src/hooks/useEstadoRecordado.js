import { useCallback, useEffect, useState } from 'react'

// Como useState, pero el valor se recuerda en esta pestaña (sessionStorage) bajo `clave`: al abrir un detalle y volver, el listado
// conserva su página, búsqueda y filtros. Muere al cerrar la pestaña y se borra al cerrar sesión (ver olvidarEstadosRecordados), así
// que una cuenta nunca hereda los filtros de otra. Si el almacenamiento no está disponible, funciona como un useState normal.
const PREFIJO = 'spgth:listado:'

const leer = (clave, inicial) => {
  try {
    const crudo = sessionStorage.getItem(PREFIJO + clave)
    return crudo == null ? inicial : JSON.parse(crudo)
  } catch {
    return inicial
  }
}

export function olvidarEstadosRecordados() {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith(PREFIJO))
      .forEach((k) => sessionStorage.removeItem(k))
  } catch {
    // sin almacenamiento: nada que olvidar
  }
}

export default function useEstadoRecordado(clave, inicial) {
  const [valor, setValor] = useState(() => leer(clave, inicial))
  useEffect(() => {
    try {
      if (valor === inicial) sessionStorage.removeItem(PREFIJO + clave)
      else sessionStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
    } catch {
      // sin almacenamiento: el estado sigue funcionando en memoria
    }
  }, [clave, valor, inicial])
  return [valor, useCallback((v) => setValor(v), [])]
}
