import { Fragment } from 'react'

import Footer from '@components/footer'
import Faq from '@components/home/components/faq'
import FinalCta from '@components/home/components/finalCta'
import CustomPuzzleForm from '@components/home/components/customPuzzleForm'
import Hero from '@components/home/components/hero'
import HomeSection from '@components/home/components/homeSection'
import LevelShowcase from '@components/home/components/levelShowcase'
import Multiplayer from '@components/home/components/multiplayer'
import Playground from '@components/home/components/playground'
import PlaygroundProvider from '@components/home/components/playgroundProvider'
import StepList from '@components/home/components/stepList'
import UseCases from '@components/home/components/useCases'
import { SECTION_IDS } from '@components/home/constants'
import { sectionTitle } from '@components/primitives'

export default function LandingPage() {
  return (
    <Fragment>
      <PlaygroundProvider>
        <Hero
          description="MindGrid es una web para jugar y crear sopas de letras. Elige un tablero o pídele uno a la IA, compite en tiempo real con hasta siete amigos y suma puntos en la clasificación global."
          primaryAction={{ label: 'Crear cuenta gratis', href: '/sign-up' }}
          secondaryAction={{
            label: 'Jugar ahora',
            href: `#${SECTION_IDS.playground}`,
          }}
          title="Sopas de letras para jugar a solas o con amigos"
        />
        <Playground />
        <CustomPuzzleForm
          description="Los nombres de tu familia, el vocabulario de la clase, un chiste interno. O dale un tema a la IA y ella arma el tablero."
          title="Tus palabras, tu tamaño"
        />
        <LevelShowcase
          description="El nivel decide en qué direcciones se esconden las palabras. El tamaño del tablero lo pones tú."
          title="Empieza fácil. Complícate cuando quieras."
        />
        <Multiplayer
          action={{ label: 'Crear cuenta gratis', href: '/sign-up' }}
          description="Todos ven las mismas letras en tiempo real. Tus puntos también cuentan para la clasificación global."
          ranking={[
            { name: 'Vale', score: 420, percent: 100 },
            { name: 'Andrés', score: 360, percent: 88 },
            { name: 'Tú', score: 310, percent: 76 },
            { name: 'Sofi', score: 240, percent: 62 },
          ]}
          rankingNote="Partida de ejemplo"
          title="Ocho jugadores. Un tablero. Gana el más rápido."
        />
        <UseCases
          items={[
            {
              title: 'En la pausa del café',
              description:
                'Un tablero pequeño, unos minutos y de vuelta a lo tuyo.',
            },
            {
              title: 'En clase',
              description:
                'Convierte el vocabulario de la semana en un juego para todo el grupo.',
            },
            {
              title: 'Con la familia lejos',
              description:
                'Cada quien desde su casa, todos en el mismo tablero.',
            },
          ]}
          title="Cabe en cualquier rato"
        />
        <HomeSection>
          <h2 className={sectionTitle({ class: 'mb-3' })}>
            De cero a jugar en cuatro pasos
          </h2>
          <StepList
            steps={[
              { step: 1, title: 'Crea tu cuenta', description: 'Es gratis.' },
              {
                step: 2,
                title: 'Elige un tablero',
                description: 'O crea uno del tamaño que quieras.',
              },
              {
                step: 3,
                title: 'Escoge el modo',
                description: 'A solas o multijugador.',
              },
              {
                step: 4,
                title: 'Encuentra y suma',
                description: 'Cada palabra te hace subir.',
              },
            ]}
          />
        </HomeSection>
        <Faq
          items={[
            {
              question: '¿Tengo que registrarme para jugar?',
              answer:
                'El tablero de esta página se juega sin cuenta. Para guardar puntos y aparecer en la clasificación, crea una gratis.',
            },
            {
              question: '¿De qué tamaño puede ser el tablero?',
              answer:
                'Del que quieras. Eliges cuántas columnas y cuántas filas tiene, y no hace falta que sea cuadrado.',
            },
            {
              question: '¿Cuántas personas pueden jugar juntas?',
              answer: 'Hasta ocho en el mismo tablero, al mismo tiempo.',
            },
            {
              question: '¿Cómo crea los tableros la IA?',
              answer:
                'Tú eliges el tema. La IA propone las palabras y el tablero queda listo para jugar.',
            },
            {
              question: '¿Cómo marco una palabra?',
              answer:
                'Arrastra desde la primera letra hasta la última, o toca una y luego la otra. Con teclado, usa las flechas y Enter.',
            },
            {
              question: '¿Las tildes cuentan?',
              answer:
                'En el tablero las letras van sin tilde: «limón» aparece como LIMON. La ñ sí se respeta.',
            },
          ]}
          title="Preguntas frecuentes"
        />
        <FinalCta
          description="Siempre hay otra palabra escondida."
          replayLabel="Jugar otro tablero"
          signUpAction={{ label: 'Crear cuenta gratis', href: '/sign-up' }}
          title="¿Una más?"
        />
      </PlaygroundProvider>
      <Footer />
    </Fragment>
  )
}
