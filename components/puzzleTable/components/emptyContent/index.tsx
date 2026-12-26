import { JSX } from 'react'

interface EmptyContentProps {
  hasFilters?: boolean
}

function EmptyContent({ hasFilters = false }: EmptyContentProps): JSX.Element {
  return (
    <div className="py-6">
      <p className="text-base font-bold text-foreground">
        {hasFilters ? 'Ninguna sopa coincide' : 'Aún no tienes sopas de letras'}
      </p>
      <p className="mt-1 text-sm text-default-600">
        {hasFilters
          ? 'Prueba con otro nombre o cambia el nivel.'
          : 'Crea la primera con el botón de arriba.'}
      </p>
    </div>
  )
}

export default EmptyContent
