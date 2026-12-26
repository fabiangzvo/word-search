'use client'

import { type JSX, useCallback } from 'react'
import { Button, Form, Input, Link } from '@heroui/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'

import PasswordInput from '@components/passwordInput'
import type { INotification } from '@/types/notification'
import { type RegisterUserType, RegisterUserSchema } from '@schemas/user'

const FIELD_CLASS_NAMES = {
  base: 'w-full',
  inputWrapper:
    'relative h-[50px] min-h-[50px] w-full rounded-[14px] border-2 border-divider bg-content1 px-3 shadow-none transition-colors data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary group-data-[invalid=true]:border-danger',
  input:
    'bg-clip-border text-center text-base text-foreground caret-foreground placeholder:text-default-500 placeholder:opacity-100',
  description: 'mt-1.5 text-center text-sm text-default-600',
  errorMessage: 'mt-1.5 text-center text-sm font-semibold text-danger',
}

const PASSWORD_CLASS_NAMES = {
  ...FIELD_CLASS_NAMES,
  inputWrapper: `${FIELD_CLASS_NAMES.inputWrapper} px-[46px]`,
}

export default function SignUp(): JSX.Element {
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterUserType>({
    resolver: zodResolver(RegisterUserSchema),
  })

  const onSubmit = useCallback(
    async (formData: RegisterUserType) => {
      const notification: INotification = {
        message: 'Usuario creado!',
        settings: { type: 'success', position: 'top-right' },
      }
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          password: formData.password,
          email: formData.email,
          username: formData.username,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        const error = await res.json()

        console.error(error.error)
        notification.message = 'No se ha podido crear el usuario.'
        notification.settings.type = 'error'

        toast(notification.message, notification.settings)

        return
      }

      toast(notification.message, notification.settings)
      router.push('/login')
    },
    [router]
  )

  return (
    <Form
      className="flex w-full flex-col items-stretch gap-5 text-center"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="signup-name"
        >
          Nombre completo <span className="text-danger">*</span>
        </label>
        <Input
          isRequired
          autoComplete="off"
          classNames={FIELD_CLASS_NAMES}
          errorMessage={errors.name?.message}
          id="signup-name"
          isDisabled={isSubmitting}
          isInvalid={!!errors.name?.message}
          label={undefined}
          placeholder="Laura Gómez"
          type="text"
          variant="bordered"
          {...register('name')}
        />
      </div>
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="signup-username"
        >
          Nombre de usuario <span className="text-danger">*</span>
        </label>
        <Input
          isRequired
          autoCapitalize="none"
          autoComplete="off"
          classNames={FIELD_CLASS_NAMES}
          errorMessage={errors.username?.message}
          id="signup-username"
          isDisabled={isSubmitting}
          isInvalid={!!errors.username?.message}
          label={undefined}
          placeholder="lauragomez"
          spellCheck="false"
          type="text"
          variant="bordered"
          {...register('username')}
        />
      </div>
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="signup-email"
        >
          Correo electrónico <span className="text-danger">*</span>
        </label>
        <Input
          isRequired
          autoComplete="off"
          classNames={FIELD_CLASS_NAMES}
          errorMessage={errors.email?.message}
          id="signup-email"
          inputMode="email"
          isDisabled={isSubmitting}
          isInvalid={!!errors.email?.message}
          label={undefined}
          placeholder="tu@correo.com"
          type="email"
          variant="bordered"
          {...register('email')}
        />
      </div>
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="signup-password"
        >
          Contraseña <span className="text-danger">*</span>
        </label>
        <PasswordInput
          autoComplete="new-password"
          classNames={PASSWORD_CLASS_NAMES}
          description={
            !errors.password?.message ? 'Mínimo 8 caracteres' : undefined
          }
          errorMessage={errors.password?.message}
          id="signup-password"
          isDisabled={isSubmitting}
          isInvalid={!!errors.password?.message}
          label={undefined}
          {...register('password')}
        />
      </div>
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="signup-confirm-password"
        >
          Confirmar contraseña <span className="text-danger">*</span>
        </label>
        <PasswordInput
          autoComplete="new-password"
          classNames={PASSWORD_CLASS_NAMES}
          errorMessage={errors.confirmPassword?.message}
          id="signup-confirm-password"
          isDisabled={isSubmitting}
          isInvalid={!!errors.confirmPassword?.message}
          label={undefined}
          {...register('confirmPassword')}
        />
      </div>
      <Button
        className="mt-1 h-[50px] w-full rounded-[14px] text-base font-bold"
        color="primary"
        isLoading={isSubmitting}
        type="submit"
      >
        Crear cuenta
      </Button>
      <p className="mt-1 w-full text-center text-balance text-default-600">
        ¿Ya tienes cuenta?{' '}
        <Link
          className="font-bold underline-offset-[3px] hover:underline"
          color="primary"
          href="/login"
        >
          Iniciar sesión
        </Link>
      </p>
    </Form>
  )
}
