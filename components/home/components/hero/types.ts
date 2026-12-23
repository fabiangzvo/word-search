export interface HeroAction {
  label: string
  href: string
}

export interface HeroProps {
  title: string
  description: string
  primaryAction: HeroAction
  secondaryAction: HeroAction
}
