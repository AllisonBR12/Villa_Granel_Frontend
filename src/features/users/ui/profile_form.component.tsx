'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { user_profile } from '@/features/users/domain/user_profile.entity';
import { cn } from '@/shared/lib/cn.util';
import { Button } from '@/shared/ui/button.component';
import { ConfirmationModal } from '@/shared/ui/confirmation_modal.component';
import { TextField } from '@/shared/ui/text_field.component';

// Schema de edición de perfil (HU024): datos personales obligatorios; contraseña opcional si ambos campos van vacíos.
const profile_schema = z
  .object({
    first_name: z.string().min(1, 'El nombre es obligatorio.'),
    last_name: z.string().min(1, 'Los apellidos son obligatorios.'),
    phone: z.string().min(1, 'El teléfono es obligatorio.'),
    email: z.string().min(1, 'El correo es obligatorio.'),
    // Contraseña nueva opcional; si se llena, debe cumplir reglas abajo.
    password: z.string(),
    // Confirmación solo se exige coherencia si hay password.
    password_confirm: z.string(),
  })
  // Si el usuario escribió password, exige mínimo 8 caracteres.
  .refine((d) => !d.password || d.password.length >= 8, {
    message: 'La contraseña debe tener al menos 8 caracteres.',
    path: ['password'],
  })
  // Si hay password, confirmación debe coincidir.
  .refine((d) => d.password === d.password_confirm, {
    message: 'Las contraseñas no coinciden.',
    path: ['password_confirm'],
  });

// Valores del formulario alineados al schema.
type profile_form_values = z.infer<typeof profile_schema>;

// Formulario de Mi Perfil (HU024): carga valores iniciales desde props (inyectadas por página/composición).
export function ProfileForm({ profile }: { profile: user_profile }) {
  const [is_modal_open, set_is_modal_open] = useState(false);
  const [pending_values, set_pending_values] =
    useState<profile_form_values | null>(null);
  const [success_message, set_success_message] = useState<string | null>(null);
  const [error_message, set_error_message] = useState<string | null>(null);
  const [show_password, set_show_password] = useState(false);
  const [show_password_confirm, set_show_password_confirm] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<profile_form_values>({
    resolver: zodResolver(profile_schema),
    defaultValues: {
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone: profile.phone ?? '',
      email: profile.email,
      password: '',
      password_confirm: '',
    },
  });

  const on_valid = (data: profile_form_values) => {
    set_success_message(null);
    set_error_message(null);
    set_pending_values(data);
    set_is_modal_open(true);
  };

  const on_confirm = () => {
    if (!pending_values) return;
    set_is_modal_open(false);
    if (pending_values.email.includes('error')) {
      set_error_message('No pudimos actualizar tu perfil. Intentá de nuevo.');
      return;
    }
    console.log('HU024 perfil modificado (mock):', pending_values);
    set_success_message('Perfil actualizado correctamente.');
    set_pending_values(null);
  };

  const on_cancel = () => {
    set_is_modal_open(false);
    set_pending_values(null);
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_valid)}
      noValidate
    >
      {success_message ? (
        <p
          className="rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B4D3E]"
          role="status"
        >
          {success_message}
        </p>
      ) : null}
      {error_message ? (
        <p
          className="rounded-md border border-red-200 bg-red-50/80 px-3 py-2 font-sans text-sm text-red-800"
          role="alert"
        >
          {error_message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="first_name"
          label="Nombre"
          error_message={errors.first_name?.message}
          {...register('first_name')}
        />
        <TextField
          id="last_name"
          label="Apellidos"
          error_message={errors.last_name?.message}
          {...register('last_name')}
        />
      </div>
      <TextField
        id="phone"
        label="Teléfono"
        error_message={errors.phone?.message}
        {...register('phone')}
      />
      <TextField
        id="email"
        type="email"
        label="Correo electrónico"
        error_message={errors.email?.message}
        {...register('email')}
      />

      <div className="mt-2 rounded-2xl border border-white/60 bg-white/35 p-4 backdrop-blur-md">
        <p className="font-sans text-sm font-semibold text-[#1B4D3E]">
          Cambiar contraseña
        </p>
        <p className="mt-1 font-sans text-xs text-[#1B2B22]/70">
          Dejá ambos campos vacíos para mantener tu contraseña actual.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="password"
              className="font-sans text-sm font-medium text-[#1B2B22]"
            >
              Nueva contraseña
            </label>
            <div className="relative mt-2">
              <input
                id="password"
                type={show_password ? 'text' : 'password'}
                aria-invalid={Boolean(errors.password)}
                className={cn(
                  'min-h-11 w-full rounded-2xl border bg-white/60 px-4 py-3 pr-12 font-sans text-base text-[#1B2B22] shadow-sm shadow-[#1B4D3E]/5 backdrop-blur-md',
                  errors.password ? 'border-[#9B3D2E]' : 'border-white/70',
                )}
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
              <p className="mt-2 text-sm text-[#9B3D2E]" role="alert">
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
            <div className="relative mt-2">
              <input
                id="password_confirm"
                type={show_password_confirm ? 'text' : 'password'}
                aria-invalid={Boolean(errors.password_confirm)}
                className={cn(
                  'min-h-11 w-full rounded-2xl border bg-white/60 px-4 py-3 pr-12 font-sans text-base text-[#1B2B22] shadow-sm shadow-[#1B4D3E]/5 backdrop-blur-md',
                  errors.password_confirm
                    ? 'border-[#9B3D2E]'
                    : 'border-white/70',
                )}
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
                {show_password_confirm ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
            {errors.password_confirm ? (
              <p className="mt-2 text-sm text-[#9B3D2E]" role="alert">
                {errors.password_confirm.message}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <Button type="submit" full_width disabled={isSubmitting}>
          Guardar cambios
        </Button>
      </div>

      <ConfirmationModal
        is_open={is_modal_open}
        title="Confirmar cambios"
        message="¿Querés guardar los cambios de tu perfil?"
        confirm_label="Sí, guardar"
        on_cancel={on_cancel}
        on_confirm={on_confirm}
      />
    </form>
  );
}
