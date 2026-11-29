import { armarTelefono, partirTelefono, telefonoValido } from './camposPersonales'

// Reglas y valores iniciales del formulario de datos personales de una postulación. Las reglas de edad se repiten aquí
// solo para avisar al instante; el servidor es quien las exige.

export const EDAD_MINIMA = 16
export const MAYORIA_DE_EDAD = 18

// Solo 'hombre' y 'mujer' (códigos del tema 'sexo' en el backend).
export const OPCIONES_SEXO = [
  { codigo: 'hombre', nombre: 'Masculino' },
  { codigo: 'mujer', nombre: 'Femenino' },
]

export const ID_SECCION_DATOS = 'seccion-datos-personales'
export const ID_SECCION_AUTORIZACION = 'seccion-autorizacion-datos'

export const FORM_VACIO = {
  sexo: '',
  tipo_documento_identidad: '',
  numero_documento: '',
  nombres: '',
  apellidos: '',
  fecha_nacimiento: '',
  telefono: '',
  departamento: '',
  municipio: '',
  direccion: '',
  nivel_formacion: '',
  representante_nombre: '',
  representante_tipo_documento: '',
  representante_documento: '',
  representante_telefono: '',
  representante_correo: '',
  representante_telefono_alterno: '',
  representante_departamento: '',
  representante_municipio: '',
  representante_parentesco: '',
  representante_conoce: false,
  acepta_tratamiento_datos: false,
}

// Todos los datos del representante legal: solo viajan al servidor si la persona es menor de edad (16 y 17 años).
export const CAMPOS_REPRESENTANTE = [
  'representante_nombre',
  'representante_tipo_documento',
  'representante_documento',
  'representante_telefono',
  'representante_correo',
  'representante_telefono_alterno',
  'representante_departamento',
  'representante_municipio',
  'representante_parentesco',
  'representante_conoce',
]

// Los que un menor debe llenar. La residencia y el teléfono alterno son opcionales; además debe confirmar que su
// representante conoce la postulación (la autorización en sí se firma en persona al contratar).
const OBLIGATORIOS_REPRESENTANTE = [
  'representante_nombre',
  'representante_tipo_documento',
  'representante_documento',
  'representante_telefono',
  'representante_correo',
  'representante_parentesco',
]

// Edad en años cumplidos a una fecha 'AAAA-MM-DD'; null si la fecha no es válida o es futura.
export function edadDe(fecha, hoy = new Date()) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha ?? '')
  if (!partes) return null
  const [, anio, mes, dia] = partes.map(Number)
  const nacimiento = new Date(anio, mes - 1, dia)
  if (nacimiento.getFullYear() !== anio || nacimiento.getMonth() !== mes - 1 || nacimiento > hoy) return null

  let edad = hoy.getFullYear() - anio
  if (hoy.getMonth() < mes - 1 || (hoy.getMonth() === mes - 1 && hoy.getDate() < dia)) edad -= 1
  return edad
}

// 'sin_fecha' | 'bajo_minimo' (no puede continuar) | 'menor' (16 y 17: lleva representante) | 'mayor'.
export function categoriaDeEdad(fecha, hoy = new Date()) {
  const edad = edadDe(fecha, hoy)
  if (edad === null) return 'sin_fecha'
  if (edad < EDAD_MINIMA) return 'bajo_minimo'
  return edad < MAYORIA_DE_EDAD ? 'menor' : 'mayor'
}

// Campos que el servidor exige siempre (el representante solo con 16 o 17 años).
const OBLIGATORIOS = [
  'sexo', 'tipo_documento_identidad', 'numero_documento', 'nombres', 'apellidos', 'fecha_nacimiento', 'telefono',
  'departamento', 'municipio', 'nivel_formacion',
]

// ¿Están todos los campos obligatorios llenos? Sirve para no guardar solos datos a medias.
export function formCompleto(form, hoy = new Date()) {
  const esMenor = categoriaDeEdad(form.fecha_nacimiento, hoy) === 'menor'
  const obligatorios = esMenor ? [...OBLIGATORIOS, ...OBLIGATORIOS_REPRESENTANTE] : OBLIGATORIOS
  const telefonos = esMenor ? ['telefono', 'representante_telefono'] : ['telefono']
  // El teléfono alterno es opcional, pero si se escribe debe estar completo.
  const alternoBien = !esMenor || !String(form.representante_telefono_alterno ?? '').trim() || telefonoValido(form.representante_telefono_alterno)
  return (
    obligatorios.every((campo) => String(form[campo] ?? '').trim() !== '') &&
    telefonos.every((campo) => telefonoValido(form[campo])) &&
    alternoBien &&
    (!esMenor || form.representante_conoce === true)
  )
}

function normalizarTelefono(valor) {
  if (!valor) return ''
  const { codigo, numero } = partirTelefono(valor)
  return armarTelefono(codigo, numero)
}

const ETIQUETAS = {
  sexo: 'sexo', tipo_documento_identidad: 'tipo de documento', numero_documento: 'número de documento', nombres: 'nombres',
  apellidos: 'apellidos', fecha_nacimiento: 'fecha de nacimiento', telefono: 'teléfono', departamento: 'departamento',
  municipio: 'municipio', nivel_formacion: 'nivel de formación', representante_nombre: 'nombre del representante',
  representante_tipo_documento: 'tipo de documento del representante', representante_documento: 'documento del representante',
  representante_telefono: 'teléfono del representante', representante_correo: 'correo del representante',
  representante_parentesco: 'parentesco del representante',
}

// Nombres de los obligatorios que faltan (para decir cuáles, no solo «completa tus datos»).
export function camposFaltantes(form, hoy = new Date()) {
  const esMenor = categoriaDeEdad(form.fecha_nacimiento, hoy) === 'menor'
  const obligatorios = esMenor ? [...OBLIGATORIOS, ...OBLIGATORIOS_REPRESENTANTE] : OBLIGATORIOS
  const faltan = obligatorios.filter((campo) => String(form[campo] ?? '').trim() === '').map((campo) => ETIQUETAS[campo])
  if (esMenor && form.representante_conoce !== true) faltan.push('declaración de que tu representante conoce la postulación')
  return faltan
}

// Lo releído del servidor tras un guardado, sin pisar lo que la persona cambió mientras ese guardado estaba en curso
// (`enviado` = el formulario que se mandó; lo que difiere de él en `actual` es posterior y se conserva).
export function conservarCambiosPosteriores(delServidor, actual, enviado) {
  return Object.fromEntries(Object.keys(delServidor).map((campo) => [campo, actual[campo] !== enviado[campo] ? actual[campo] : delServidor[campo]]))
}

// Valores del formulario a partir de lo guardado en la postulación (o vacío si aún no hay datos).
export function formDesdeDatos(datos) {
  if (!datos) return { ...FORM_VACIO }
  return {
    ...FORM_VACIO,
    ...Object.fromEntries(
      Object.entries(datos).filter(([campo, valor]) => campo in FORM_VACIO && valor !== null && typeof valor !== 'object'),
    ),
    sexo: datos.sexo?.codigo ?? '',
    tipo_documento_identidad: datos.tipo_documento_identidad?.codigo ?? '',
    // El servidor devuelve { codigo, nombre }; el formulario trabaja con los códigos oficiales (DIVIPOLA).
    departamento: datos.departamento?.codigo ?? '',
    municipio: datos.municipio?.codigo ?? '',
    representante_tipo_documento: datos.representante_tipo_documento?.codigo ?? '',
    representante_departamento: datos.representante_departamento?.codigo ?? '',
    representante_municipio: datos.representante_municipio?.codigo ?? '',
    nivel_formacion: datos.nivel_formacion?.codigo ?? '',
    // Un teléfono guardado antes de existir el código del país se muestra y se vuelve a guardar como colombiano (+57).
    telefono: normalizarTelefono(datos.telefono),
    representante_telefono: normalizarTelefono(datos.representante_telefono),
    representante_telefono_alterno: normalizarTelefono(datos.representante_telefono_alterno),
  }
}

// Cuerpo del PUT: sin los datos del representante si la persona es mayor de edad.
export function cuerpoDesdeForm(form, hoy = new Date()) {
  const cuerpo = { ...form }
  if (categoriaDeEdad(form.fecha_nacimiento, hoy) !== 'menor') {
    CAMPOS_REPRESENTANTE.forEach((campo) => delete cuerpo[campo])
  }
  return cuerpo
}
