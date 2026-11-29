/** Páginas que se muestran: números y 'inicio'/'fin' donde van los puntos suspensivos. `max` es 7 (normal) o 5 (estrecho). */
export function paginasVisibles(actual, ultima, max = 7) {
  if (ultima <= max) return Array.from({ length: ultima }, (_, i) => i + 1)
  const bloque = max - 2 // páginas contiguas pegadas a un extremo
  if (actual <= max - 3) return [...Array.from({ length: bloque }, (_, i) => i + 1), 'fin', ultima]
  if (actual >= ultima - (max - 4)) return [1, 'inicio', ...Array.from({ length: bloque }, (_, i) => ultima - bloque + 1 + i)]
  const mitad = (max - 5) / 2
  return [1, 'inicio', ...Array.from({ length: max - 4 }, (_, i) => actual - mitad + i), 'fin', ultima]
}
