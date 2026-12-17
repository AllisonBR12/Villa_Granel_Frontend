'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

// Schema de recuperación (HU022): solo pide correo; respuesta siempre genérica para no revelar si existe la cuenta.
const schema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio.')
    .email('Correo inválido.'),
});

// Tipo del form inferido del schema.
type values = z.infer<typeof schema>;

// Formulario "olvidé mi contraseña": al enviar muestra mensaje genérico de éxito (mock).
export function ForgotPasswordForm() {
  // Estado local: true cuando ya se "envió" la solicitud (mock) para mostrar mensaje genérico.
  const [sent, set_sent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  // Submit mock: registra datos y muestra mensaje neutro (no confirma existencia del correo).
  const on_submit = async (data: values) => {
    console.log('HU022 forgot (mock):', data);
    set_sent(true);
  };

  if (sent) {
    return (
      <p
        className="rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B2B22]"
        role="status"
      >
        Si el correo existe, vas a recibir instrucciones para restablecer tu
        contraseña.
      </p>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      <TextField
        id="email"
        type="email"
        label="Correo electrónico"
        placeholder="tu@correo.com"
        error_message={errors.email?.message}
        {...register('email')}
      />
      <div className="pt-2">
        <Button type="submit" full_width disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Enviar instrucciones'}
        </Button>
      </div>
    </form>
  );
}
