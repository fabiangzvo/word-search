import { type JSX } from 'react'

import ExploreContent from '@components/explore'
import Footer from '@components/footer'

export const dynamic = 'force-dynamic'

function Explore(): JSX.Element {
  return (
    <div className="mx-auto w-full max-w-[1232px] pb-9 pt-10 text-center">
      <h1 className="text-balance text-[clamp(2.25rem,8vw,3.5rem)] font-extrabold leading-none tracking-[-0.04em] text-foreground">
        Explora sopas de letras
      </h1>
      <p className="mx-auto mb-[30px] mt-3.5 max-w-[52ch] text-balance text-[17px] leading-relaxed text-default-600">
        Elige una que haya compartido otra persona y juega.
      </p>
      <ExploreContent />
      <Footer />
    </div>
  )
}

export default Explore
