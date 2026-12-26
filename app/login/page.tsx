import type { JSX } from 'react'

import Footer from '@components/footer'
import SignIn from '@components/signIn'
import WordSearchBoard from '@components/wordSearchBoard'
import type { FoundWord } from '@/types/wordGrid'

const LOGIN_BOARD_LETTERS = [
  'MTRBNICJ',
  'CHOLADNU',
  'RISMVTBE',
  'NBTOCLRG',
  'EDUIPSMA',
  'TVNRGAOC',
  'ILETRASB',
  'SUMDBNET',
].map((row) => row.split(''))

const LOGIN_BOARD_WORDS: FoundWord[] = [
  // HOLA
  {
    points: [
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 1, col: 4 },
    ],
    colorIndex: 0,
  },
  // JUEGA
  {
    points: [
      { row: 0, col: 7 },
      { row: 1, col: 7 },
      { row: 2, col: 7 },
      { row: 3, col: 7 },
      { row: 4, col: 7 },
    ],
    colorIndex: 2,
  },
  // SOPA
  {
    points: [
      { row: 2, col: 2 },
      { row: 3, col: 3 },
      { row: 4, col: 4 },
      { row: 5, col: 5 },
    ],
    colorIndex: 1,
  },
  // LETRAS
  {
    points: [
      { row: 6, col: 1 },
      { row: 6, col: 2 },
      { row: 6, col: 3 },
      { row: 6, col: 4 },
      { row: 6, col: 5 },
      { row: 6, col: 6 },
    ],
    colorIndex: 3,
  },
]

function Login(): JSX.Element {
  return (
    <section>
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 items-center gap-[clamp(28px,7vw,88px)] py-9 pb-[52px] md:grid-cols-2 max-md:py-7 max-md:pb-10">
        <div className="mx-auto w-full max-w-[420px] min-w-0 text-center">
          <h1 className="text-balance text-[clamp(2.25rem,6.4vw,3.375rem)] font-extrabold leading-none tracking-[-0.04em] text-foreground">
            Hola de nuevo
          </h1>
          <p className="mb-[26px] mt-3 text-base text-default-600">
            Inicia sesión y sigue jugando.
          </p>
          <SignIn />
        </div>
        <div aria-hidden="true" className="hidden min-w-0 md:block">
          <WordSearchBoard
            readOnly
            className="max-w-[460px]"
            found={LOGIN_BOARD_WORDS}
            letters={LOGIN_BOARD_LETTERS}
          />
        </div>
      </div>
      <Footer />
    </section>
  )
}

export default Login
