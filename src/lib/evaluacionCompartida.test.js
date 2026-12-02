import { describe, expect, it } from 'vitest'
import { dividirPerfil, mezclarMarcas, mezclarTexto, unirPerfil } from './evaluacion'

describe('dividirPerfil / unirPerfil', () => {
  it('separa documentos, habilidades e ítems y los vuelve a unir', () => {
    const perfil = { 'doc-1': true, 'skill-3': false, 'docitem-1-0': true, 'req-viejo': true }
    const partes = dividirPerfil(perfil)

    expect(partes.respuestas).toEqual({ 'doc-1': true })
    expect(partes.skillMarcas).toEqual({ 'skill-3': false })
    expect(partes.itemMarcas).toEqual({ 'docitem-1-0': true })
    expect(unirPerfil(partes)).toEqual({ 'doc-1': true, 'skill-3': false, 'docitem-1-0': true })
  })

  it('descarta un «Cumple» de un documento obligatorio que no tiene archivo', () => {
    const documentos = [{ id: 'doc-1', obligatorio: true, estado: 'pendiente' }, { id: 'doc-2', obligatorio: true, estado: 'subido' }]
    const { respuestas } = dividirPerfil({ 'doc-1': true, 'doc-2': true }, documentos)

    expect(respuestas).toEqual({ 'doc-2': true })
  })

  it('un «No cumple» de un documento sin archivo se conserva', () => {
    const documentos = [{ id: 'doc-1', obligatorio: true, estado: 'pendiente' }]
    expect(dividirPerfil({ 'doc-1': false }, documentos).respuestas).toEqual({ 'doc-1': false })
  })
})

describe('mezclarMarcas', () => {
  it('sin cambios propios toma todo lo que guardó la otra persona', () => {
    const base = { 'doc-1': true }
    expect(mezclarMarcas(base, { ...base }, { 'doc-1': true, 'doc-2': false })).toEqual({ 'doc-1': true, 'doc-2': false })
  })

  it('lo que la persona cambió y no guardó se conserva aunque el otro haya guardado otra cosa', () => {
    const base = { 'doc-1': true }
    const local = { 'doc-1': true, 'docitem-3-0': true } // yo marqué un ítem
    const remoto = { 'doc-1': true, 'doc-2': false } // el otro calificó un documento
    expect(mezclarMarcas(base, local, remoto)).toEqual({ 'doc-1': true, 'docitem-3-0': true, 'doc-2': false })
  })

  it('si los dos cambiaron lo mismo, manda lo de quien está editando', () => {
    const base = { 'doc-1': true }
    expect(mezclarMarcas(base, { 'doc-1': false }, { 'doc-1': true, 'doc-2': true })).toEqual({ 'doc-1': false, 'doc-2': true })
  })

  it('si la persona borró una marca y el otro no la tocó, queda borrada', () => {
    const base = { 'doc-1': true, 'doc-2': false }
    expect(mezclarMarcas(base, { 'doc-2': false }, { 'doc-1': true, 'doc-2': false })).toEqual({ 'doc-2': false })
  })

  it('si el otro borró una marca que la persona no tocó, también se borra', () => {
    const base = { 'doc-1': true, 'doc-2': false }
    expect(mezclarMarcas(base, { ...base }, { 'doc-2': false })).toEqual({ 'doc-2': false })
  })

  it('arranca vacío sin romperse', () => {
    expect(mezclarMarcas(undefined, undefined, undefined)).toEqual({})
  })
})

describe('mezclarTexto', () => {
  it('si la persona escribió, manda lo suyo; si no, lo del servidor', () => {
    expect(mezclarTexto('', 'Falta firma', 'Otro texto')).toBe('Falta firma')
    expect(mezclarTexto('Antes', 'Antes', 'Lo que escribió el otro')).toBe('Lo que escribió el otro')
  })
})
