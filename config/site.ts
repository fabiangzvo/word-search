export type SiteConfig = typeof siteConfig

export const siteConfig = {
  name: 'MindGrid',
  description:
    'Juega y crea sopas de letras a solas o con amigos. Elige un tablero o pídele uno a la IA, compite en tiempo real y suma puntos en la clasificación global.',
  navItems: [
    {
      label: 'Home',
      href: '/',
    },
    {
      label: 'Explorar',
      href: '/explore',
    },
    {
      label: 'Dashboard',
      href: '/dashboard',
      authOnly: true,
    },
    {
      label: 'Niveles',
      href: '/#niveles',
      landingOnly: true,
    },
    {
      label: 'Multijugador',
      href: '/#multijugador',
      landingOnly: true,
    },
    {
      label: 'Preguntas',
      href: '/#preguntas',
      landingOnly: true,
    },
  ],
  links: {
    portfolio: 'https://fabiangzvo.netlify.app',
    github: 'https://github.com/fabiangzvo',
    twitter: 'https://x.com/fabiangzvo',
  },
}
