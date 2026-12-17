'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/shared/ui/button.component';

// Schema de reseteo (HU022): nueva contraseña con longitud mínima y confirmación igual.
const schema = z
  .object({
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    password_confirm: z.string().min(1, 'Confirmá la contraseña.'),
  })
  // Regla cruzada para asegurar que el usuario escribió la misma contraseña dos veces.
  .refine((d) => d.password === d.password_confirm, {
    message: 'Las contraseñas no coinciden.',
    path: ['password_confirm'],
  });

// Tipo inferido del formulario.
type values = z.infer<typeof schema>;

// Clases del input de contraseña (incluye espacio para el ícono del ojo).
const INPUT_CLASS =
  'mt-1 w-full rounded-md border border-white/60 bg-white/60 px-3 py-2 pr-10 font-sans text-sm text-[#1B2B22] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40';

// Formulario para definir nueva contraseña tras recuperación (mock); muestra confirmación al terminar.
export function ResetPasswordForm() {
  // Estados locales: visibilidad de cada campo y bandera de éxito (mock).
  const [show_password, set_show_password] = useState(false);
  const [show_password_confirm, set_show_password_confirm] = useState(false);
  const [done, set_done] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<values>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', password_confirm: '' },
  });

  // Submit mock: aquí iría la llamada al backend con token; hoy solo log y mensaje de éxito simulado.
  const on_submit = async (data: values) => {
    console.log('HU022 reset (mock):', data);
    set_done(true);
  };

  if (done) {
    return (
      <p
        className="rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B2B22]"
        role="status"
      >
        Contraseña actualizada (simulado). Ya podés iniciar sesión.
      </p>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      <div>
        <label
          htmlFor="password"
          className="font-sans text-sm font-medium text-[#1B2B22]"
        >
          Nueva contraseña
        </label>
        <div className="relative mt-1">
          <input
            id="password"
            type={show_password ? 'text' : 'password'}
            className={INPUT_CLASS}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => set_show_password((v) => !v)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[#1B2B22]/70"
            aria-label={
              show_password ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
          >
            {show_password ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password ? (
          <p className="mt-1 font-sans text-xs text-red-700">
            {errors.password.message}
          </p>
        ) : null}
      </div>
      <div>
        <label
          htmlFor="password_confirm"
          className="font-sans text-sm font-medium text-[#1B2B22]"
        >
          Confirmar contraseña
        </label>
        <div className="relative mt-1">
          <input
            id="password_confirm"
            type={show_password_confirm ? 'text' : 'password'}
            className={INPUT_CLASS}
            {...register('password_confirm')}
          />
          <button
            type="button"
            onClick={() => set_show_password_confirm((v) => !v)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[#1B2B22]/70"
            aria-label={
              show_password_confirm
                ? 'Ocultar contraseña'
                : 'Mostrar contraseña'
            }
          >
            {show_password_confirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password_confirm ? (
          <p className="mt-1 font-sans text-xs text-red-700">
            {errors.password_confirm.message}
          </p>
        ) : null}
      </div>
      <div className="pt-2">
        <Button type="submit" full_width disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
      </div>
    </form>
  );
}
