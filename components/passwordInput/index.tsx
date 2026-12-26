'use client'

import { useState, useCallback, useMemo, type JSX } from 'react'
import { Input, Tooltip, InputProps } from '@heroui/react'
import { EyeIcon, EyeClosedIcon } from 'lucide-react'

function PasswordInput(props: Omit<InputProps, 'type'>): JSX.Element {
  const [isVisible, setIsVisible] = useState<boolean>(false)

  const toggleVisibility = useCallback(() => {
    setIsVisible(!isVisible)
  }, [isVisible])

  const { icon, type, tooltip } = useMemo(() => {
    if (isVisible) {
      return {
        tooltip: 'Ocultar contraseña',
        type: 'text',
        icon: <EyeIcon className="pointer-events-none" size={20} />,
      }
    }

    return {
      tooltip: 'Ver contraseña',
      type: 'password',
      icon: <EyeClosedIcon className="pointer-events-none" size={20} />,
    }
  }, [isVisible])

  return (
    <Input
      isRequired
      classNames={{ inputWrapper: 'relative dark:border-default-500' }}
      endContent={
        <Tooltip content={tooltip}>
          <button
            aria-label="toggle password visibility"
            className="absolute right-[5px] top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-default-500 transition-colors hover:bg-primary-100 hover:text-primary-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary dark:hover:bg-primary/20 dark:hover:text-primary-300"
            type="button"
            onClick={toggleVisibility}
          >
            {icon}
          </button>
        </Tooltip>
      }
      errorMessage="Completa este campo"
      label="Contraseña"
      labelPlacement="outside"
      name="password"
      placeholder="tu contraseña"
      type={type}
      variant="bordered"
      {...props}
    />
  )
}

export default PasswordInput
