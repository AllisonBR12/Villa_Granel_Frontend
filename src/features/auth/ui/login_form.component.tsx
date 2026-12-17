'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

// Esquema Zod del login (HU022): valida campos requeridos y formato de correo en el front.
const login_schema = z.object({
  // Correo obligatorio con formato válido; mensajes pensados para UI en español.
  email: z
    .string()
    .min(1, 'El correo es obligatorio.')
    .email('Correo inválido.'),
  // Contraseña obligatoria (la política de fuerza se puede ampliar cuando exista backend).
  password: z.string().min(1, 'La contraseña es obligatoria.'),
});

// Tipo inferido del formulario para mantener alineado TS con el schema.
type login_form_values = z.infer<typeof login_schema>;

// Formulario de inicio de sesión (mock). Muestra error genérico para no filtrar si el correo existe.
export function LoginForm() {
  // Controla visibilidad de contraseña (toggle ojo) sin guardar el valor en otro estado.
  const [show_password, set_show_password] = useState(false);
  // Mensaje de error de "servidor" simulado; se limpia en cada intento.
  const [server_error, set_server_error] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<login_form_values>({
    resolver: zodResolver(login_schema),
    defaultValues: { email: '', password: '' },
  });

  // Envío mock: aquí se conectaría la llamada a infraestructura; hoy solo log y mensaje genérico.
  const on_submit = async (data: login_form_values) => {
    set_server_error(null);
    console.log('HU022 login (mock): ', data);
    set_server_error(
      'No pudimos iniciar sesión. Verificá tus datos e intentá de nuevo.',
    );
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      {/* Error global (simulado) con rol alert para accesibilidad. */}
      {server_error ? (
        <p
          className="rounded-md border border-red-200 bg-red-50/80 px-3 py-2 font-sans text-sm text-red-800"
          role="alert"
        >
          {server_error}
        </p>
      ) : null}
      <TextField
        id="email"
        type="email"
        label="Correo electrónico"
        placeholder="tu@correo.com"
        error_message={errors.email?.message}
        {...register('email')}
      />
      <div>
        <label
          htmlFor="password"
          className="font-sans text-sm font-medium text-[#1B2B22]"
        >
          Contraseña
        </label>
        <div className="relative mt-1">
          <input
            id="password"
            type={show_password ? 'text' : 'password'}
            className="mt-1 w-full rounded-md border border-white/60 bg-white/60 px-3 py-2 pr-10 font-sans text-sm text-[#1B2B22] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
            {...register('password')}
          />
          {/* Botón de ojo: alterna visibilidad sin enviar el form. */}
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
      <div className="pt-2">
        <Button type="submit" full_width disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Iniciar sesión'}
        </Button>
      </div>
    </form>
  );
}
