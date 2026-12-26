import { type JSX } from 'react'

import { PuzzleForm } from '@components/puzzleForm'

export default async function CreatePuzzle(): Promise<JSX.Element> {
  return (
    <div className="mx-auto flex w-full flex-col items-center pt-4">
      <h1 className="text-balance text-center text-[clamp(2.125rem,7vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-foreground">
        Crear sopa de letras
      </h1>
      <PuzzleForm />
    </div>
  )
}
