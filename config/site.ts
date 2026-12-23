export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "MindGrid",
  description:
    "Juega y crea sopas de letras a solas o con amigos. Elige un tablero o pídele uno a la IA, compite en tiempo real y suma puntos en la clasificación global.",
  navItems: [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Explorar",
      href: "/explore",
    },
    {
      label: "Niveles",
      href: "/#niveles",
    },
    {
      label: "Multijugador",
      href: "/#multijugador",
    },
    {
      label: "Preguntas",
      href: "/#preguntas",
    },
  ],
  links: {
    portfolio: "https://fabiangzvo.netlify.app",
    github: "https://github.com/fabiangzvo",
    twitter: "https://x.com/fabiangzvo",
  },
};
