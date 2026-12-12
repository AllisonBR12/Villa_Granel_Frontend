'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

const schema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio.')
    .email('Correo inválido.'),
});

type values = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [sent, set_sent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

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
