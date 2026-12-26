'use client'

import { type JSX, useActionState } from 'react'
import { Button, Input, Link, Form } from '@heroui/react'
import PasswordInput from '@components/passwordInput'

import { handleSubmit } from '@/lib/actions/authentication'

const FIELD_CLASS_NAMES = {
  base: 'w-full',
  inputWrapper:
    'relative h-[50px] min-h-[50px] w-full rounded-[14px] border-2 border-divider bg-content1 px-3 shadow-none transition-colors data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary group-data-[invalid=true]:border-danger',
  input:
    'bg-clip-border text-center text-base text-foreground caret-foreground placeholder:text-default-500 placeholder:opacity-100',
  errorMessage: 'mt-1.5 text-center text-sm font-semibold text-danger',
}

export default function SignIn(): JSX.Element {
  const [error, onSubmitForm, isLoading] = useActionState(handleSubmit, '')

  return (
    <Form
      action={onSubmitForm}
      className="flex w-full flex-col items-stretch gap-5 text-center"
    >
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="login-email"
        >
          Correo electrónico <span className="text-danger">*</span>
        </label>
        <Input
          isRequired
          classNames={FIELD_CLASS_NAMES}
          disabled={isLoading}
          errorMessage="Completa este campo"
          id="login-email"
          label={undefined}
          name="email"
          placeholder="tu@email.com"
          type="email"
          variant="bordered"
        />
      </div>
      <div className="flex w-full flex-col gap-[7px]">
        <label
          className="w-full text-center text-[15px] font-bold text-foreground"
          htmlFor="login-password"
        >
          Contraseña <span className="text-danger">*</span>
        </label>
        <PasswordInput
          classNames={{
            ...FIELD_CLASS_NAMES,
            inputWrapper: `${FIELD_CLASS_NAMES.inputWrapper} px-[46px]`,
          }}
          disabled={isLoading}
          id="login-password"
          label={undefined}
        />
      </div>
      {error && (
        <p
          aria-live="polite"
          className="w-full text-center text-sm font-semibold text-danger"
        >
          {error}
        </p>
      )}
      <Button
        className="mt-1 h-[50px] w-full rounded-[14px] text-base font-bold"
        color="primary"
        isLoading={isLoading}
        type="submit"
      >
        Ingresar
      </Button>
      <p className="mt-1 w-full text-center text-balance text-default-600">
        ¿Aún no tienes cuenta?{' '}
        <Link
          className="font-bold underline-offset-[3px] hover:underline"
          color="primary"
          href="/sign-up"
        >
          Crear cuenta gratis
        </Link>
      </p>
    </Form>
  )
}
