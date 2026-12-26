import { type JSX } from 'react'

function EmptyContent(): JSX.Element {
  return (
    <li className="col-span-full py-11 text-center text-default-600">
      <strong className="block text-xl font-extrabold tracking-[-0.02em] text-foreground">
        Ninguna sopa coincide
      </strong>
      Prueba con otra palabra o quita el filtro de nivel.
    </li>
  )
}

export default EmptyContent
