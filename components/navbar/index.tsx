'use client'

import { type JSX, useMemo, useCallback, useState } from 'react'
import {
  Navbar as NextUINavbar,
  NavbarContent,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarBrand,
  NavbarItem,
} from '@heroui/navbar'
import { Button } from '@heroui/button'
import { link as linkStyles } from '@heroui/theme'
import NextLink from 'next/link'
import clsx from 'clsx'
import Image from 'next/image'
import { useSession, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'

import { siteConfig } from '@config/site'
import ThemeSwitch from '@components/themeSwitch'
import InvitationsBell from '@components/invitationsBell'

const loginButton = (
  <Button prefetch as={NextLink} color="primary" href="/login" variant="flat">
    Iniciar Sesión
  </Button>
)

export default function Navbar(): JSX.Element {
  const session = useSession()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isAuthenticated = session.status === 'authenticated'
  const showLandingItems =
    session.status === 'unauthenticated' && pathname === '/'

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  const logout = useCallback(async () => {
    await signOut({ redirect: true, callbackUrl: '/' })
  }, [])

  const logoutButton = (
    <Button color="primary" href="/login" variant="flat" onPress={logout}>
      Cerrar sesión
    </Button>
  )

  const items = useMemo(
    () =>
      siteConfig.navItems
        .slice(1)
        .filter((item) => {
          if (item.landingOnly && !showLandingItems) return false
          if (item.authOnly && !isAuthenticated) return false

          return true
        })
        .map((item) => (
          <NavbarItem key={item.href}>
            <NextLink
              prefetch
              className={clsx(
                linkStyles({ color: 'foreground' }),
                'data-[active=true]:text-primary data-[active=true]:font-medium'
              )}
              color="foreground"
              href={item.href}
              onClick={closeMenu}
            >
              {item.label}
            </NextLink>
          </NavbarItem>
        )),
    [closeMenu, showLandingItems, isAuthenticated]
  )

  return (
    <NextUINavbar
      isMenuOpen={isMenuOpen}
      maxWidth="xl"
      position="sticky"
      onMenuOpenChange={setIsMenuOpen}
    >
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center gap-1" href="/">
            <Image
              alt="BrainWord Logo"
              height={50}
              src="/brain_transparent.png"
              width={50}
            />
            <p className="font-bold text-inherit">MindGrid</p>
          </NextLink>
        </NavbarBrand>
        <ul className="hidden md:flex gap-4 justify-start ml-2">{items}</ul>
      </NavbarContent>

      <NavbarContent
        className="hidden sm:flex basis-1/5 sm:basis-full"
        justify="end"
      >
        {session.status === 'authenticated' && (
          <NavbarItem className="hidden md:flex">
            <InvitationsBell />
          </NavbarItem>
        )}
        <NavbarItem className="hidden md:flex gap-2">
          <ThemeSwitch />
        </NavbarItem>
        <NavbarItem className="hidden md:flex">
          {session.status === 'authenticated' ? logoutButton : loginButton}
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="md:hidden basis-1 pl-4" justify="end">
        {session.status === 'authenticated' && <InvitationsBell />}
        <ThemeSwitch />
        <NavbarMenuToggle />
      </NavbarContent>

      <NavbarMenu>
        <div className="mx-4 mt-2 flex flex-col gap-2 items-center">
          {items}
        </div>
        {session.status === 'authenticated' ? logoutButton : loginButton}
      </NavbarMenu>
    </NextUINavbar>
  )
}
