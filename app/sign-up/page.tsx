import type { JSX } from 'react'

import Footer from '@components/footer'
import SignUp from '@components/signUp'
import WordSearchBoard from '@components/wordSearchBoard'
import type { FoundWord } from '@/types/wordGrid'

const SIGN_UP_BOARD_LETTERS = [
  'TNBLOIDS',
  'CREAVUNT',
  'BOLDSPTA',
  'URFNICBM',
  'SDELTVOI',
  'NIBTURLG',
  'OLVSADEO',
  'TRNCUBIS',
  'EDLOFTNU',
  'BSUGANAR',
  'VIMTLODE',
].map((row) => row.split(''))

const SIGN_UP_BOARD_WORDS: FoundWord[] = [
  // CREA
  {
    points: [
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
    ],
    colorIndex: 0,
  },
  // AMIGOS
  {
    points: [
      { row: 2, col: 7 },
      { row: 3, col: 7 },
      { row: 4, col: 7 },
      { row: 5, col: 7 },
      { row: 6, col: 7 },
      { row: 7, col: 7 },
    ],
    colorIndex: 2,
  },
  // RETA
  {
    points: [
      { row: 3, col: 1 },
      { row: 4, col: 2 },
      { row: 5, col: 3 },
      { row: 6, col: 4 },
    ],
    colorIndex: 1,
  },
  // GANA
  {
    points: [
      { row: 9, col: 3 },
      { row: 9, col: 4 },
      { row: 9, col: 5 },
      { row: 9, col: 6 },
    ],
    colorIndex: 3,
  },
]

function SingUpPage(): JSX.Element {
  return (
    <section>
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 items-center gap-[clamp(28px,7vw,88px)] py-9 pb-[52px] md:grid-cols-2 max-md:py-7 max-md:pb-10">
        <div className="mx-auto w-full max-w-[420px] min-w-0 text-center">
          <h1 className="text-balance text-[clamp(2.25rem,6.4vw,3.375rem)] font-extrabold leading-none tracking-[-0.04em] text-foreground">
            Crea tu cuenta
          </h1>
          <p className="mb-[26px] mt-3 text-balance text-base text-default-600">
            Es gratis y empiezas a jugar en segundos.
          </p>
          <SignUp />
        </div>
        <div aria-hidden="true" className="hidden min-w-0 md:block">
          <WordSearchBoard
            readOnly
            className="max-w-[440px]"
            found={SIGN_UP_BOARD_WORDS}
            letters={SIGN_UP_BOARD_LETTERS}
          />
        </div>
      </div>
      <Footer />
    </section>
  )
}

export default SingUpPage
