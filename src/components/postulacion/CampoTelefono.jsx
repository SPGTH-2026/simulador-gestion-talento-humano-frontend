import { useState } from 'react'
import BanderaPais from '../ui/BanderaPais'
import Campo from '../ui/Campo'
import Icono from '../ui/Icono'
import { CLASE_CAMPO } from '../../lib/estilos'
import {
  PAISES_TELEFONO,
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
          {/* Lista nativa (teclado, lectores y móvil funcionan sin código propio) y, encima, lo que se VE: bandera y prefijo. Las opciones
              llevan el nombre del país. Ancho de 88 px (antes 96) con la altura táctil de 44 px del campo. */}
          <div className="group relative w-22 shrink-0">
            <div
              aria-hidden="true"
              className={`${CLASE_CAMPO} pointer-events-none flex items-center justify-center gap-1.5 px-1.5 group-has-focus-visible:ring-2 group-has-focus-visible:ring-sena/60 ${deshabilitado ? 'opacity-60' : ''}`}
            >
              <BanderaPais iso={paisDe(codigo)?.iso} />
              <span className="tabular-nums">+{codigo}</span>
              <Icono nombre="chevron" className="size-3 shrink-0 opacity-70" />
            </div>
            <select
              aria-label={`País del ${etiqueta.toLowerCase().replace(' (opcional)', '')}`}
              value={codigo}
              disabled={deshabilitado}
              onChange={(e) => cambiarPais(e.target.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            >
              {PAISES_TELEFONO.map((pais) => (
                <option key={pais.codigo} value={pais.codigo}>
                  {pais.nombre} (+{pais.codigo})
                </option>
              ))}
              {!paisDe(codigo) && <option value={codigo}>Otro país (+{codigo})</option>}
            </select>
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
