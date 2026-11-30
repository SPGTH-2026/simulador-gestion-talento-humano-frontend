import { useState } from 'react'
import Campo from '../ui/Campo'
import { CLASE_CAMPO } from '../../lib/estilos'
import SelectorPais from './SelectorPais'
import {
  PAIS_POR_DEFECTO,
  armarTelefono,
  ayudaTelefono,
  digitosDe,
  limpiarNumeroTelefono,
  paisDe,
  partirTelefono,
} from '../../lib/camposPersonales'

// Teléfono con el código del país: una lista para el código (Colombia +57 por defecto) y una entrada que solo acepta números y se
// corta al largo del país (Colombia, 10 dígitos). El valor que viaja y se guarda es «+57 3001234567».
// Con el número vacío el valor es '' (el campo cuenta como sin llenar), así que el país elegido se recuerda aparte.
export default function CampoTelefono({ etiqueta, requerido = false, valor, onCambio, deshabilitado = false, error, autoComplete = 'tel-national' }) {
  const [elegido, setElegido] = useState(null)
  const partido = partirTelefono(valor)
  const codigo = valor ? partido.codigo : (elegido ?? PAIS_POR_DEFECTO)
  const [, maximo] = digitosDe(codigo)

  const cambiarPais = (nuevo) => {
    setElegido(nuevo)
    onCambio(armarTelefono(nuevo, limpiarNumeroTelefono(nuevo, partido.numero)))
  }

  return (
    <Campo etiqueta={etiqueta} requerido={requerido} error={error} ayuda={`${paisDe(codigo)?.nombre ?? 'Otro país'} (+${codigo}): ${ayudaTelefono(codigo)}, solo números.`}>
      {({ id, describedby, invalid }) => (
        <div className="flex flex-wrap gap-2">
          {/* El ancho va en el contenedor (88 px, antes 96): el campo base ya es w-full y anularía un ancho puesto en el propio botón. */}
          <div className="w-22 shrink-0">
            <SelectorPais
              etiqueta={`País del ${etiqueta.toLowerCase().replace(' (opcional)', '')}`}
              codigo={codigo}
              deshabilitado={deshabilitado}
              onElegir={cambiarPais}
            />
          </div>
          <div className="min-w-32 flex-1">
            <input
              id={id}
              type="tel"
              inputMode="numeric"
              autoComplete={autoComplete}
              maxLength={maximo}
              placeholder={codigo === '57' ? '3001234567' : ''}
              value={partido.numero}
              disabled={deshabilitado}
              aria-describedby={describedby}
              aria-invalid={invalid || undefined}
              onChange={(e) => {
                setElegido(codigo)
                onCambio(armarTelefono(codigo, limpiarNumeroTelefono(codigo, e.target.value)))
              }}
              className={CLASE_CAMPO}
            />
          </div>
        </div>
      )}
    </Campo>
  )
}
