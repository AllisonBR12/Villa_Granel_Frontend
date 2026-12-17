'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useMemo, useState } from 'react';
import {
  CANTONS,
  DISTRICTS,
  PROVINCES,
  type canton,
  type district,
} from '@/features/addresses/domain/location_mocks';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';
import { Eye, EyeOff } from 'lucide-react';

// Esquema de registro (HU021, FE con mocks): datos de cuenta + dirección + consentimiento obligatorio.
// Los mensajes están en español para mostrarse directo en la UI.
const register_schema = z
  .object({
    // Nombre del cliente (mapea a first_name en el modelo de usuario).
    first_name: z.string().min(1, 'El nombre es obligatorio.'),
    // Apellidos del cliente (mapea a last_name).
    last_name: z.string().min(1, 'Los apellidos son obligatorios.'),
    // Correo para login/recuperación; se valida formato básico en el front.
    email: z
      .string()
      .min(1, 'El correo es obligatorio.')
      .email('Correo inválido.'),
    // Teléfono de contacto (validación de formato se puede reforzar con backend).
    phone: z.string().min(1, 'El teléfono es obligatorio.'),
    // Contraseña mínima por política FE; la regla final puede ser más estricta en backend.
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    // Confirmación obligatoria para evitar errores de tipeo.
    password_confirm: z.string().min(1, 'Confirmá la contraseña.'),
    // Selección en cascada: provincia -> cantón -> distrito (IDs desde mocks de locations).
    province_id: z.string().min(1, 'Seleccioná una provincia.'),
    canton_id: z.string().min(1, 'Seleccioná un cantón.'),
    district_id: z.string().min(1, 'Seleccioná un distrito.'),
    // Texto libre con señas/detalle de la dirección de envío.
    address_detail: z
      .string()
      .min(1, 'El detalle de dirección es obligatorio.'),
    // Consentimiento de tratamiento de datos: debe ser true (checkbox obligatorio).
    accepted_data_treatment: z.literal(true, {
      error: 'Debés aceptar el tratamiento de datos.',
    }),
  })
  // Regla cruzada: la contraseña y su confirmación deben coincidir.
  .refine((data) => data.password === data.password_confirm, {
    message: 'Las contraseñas no coinciden.',
    path: ['password_confirm'],
  });

// Valores tipados del form derivados del schema Zod.
type register_form_values = z.infer<typeof register_schema>;

// Clases compartidas para selects y campos custom (mantiene glassmorphism/estilo del sistema).
const SELECT_CLASS_NAME =
  'mt-1 w-full rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B2B22] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40';

// Formulario de registro de cliente (HU021): envía datos en mock (console/alert) hasta integrar API.
export function RegisterForm() {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<register_form_values>({
    resolver: zodResolver(register_schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      password_confirm: '',
      province_id: '',
      canton_id: '',
      district_id: '',
      address_detail: '',
      accepted_data_treatment: false as unknown as true,
    },
  });

  // Estado local solo para mostrar/ocultar contraseñas (no se persiste ni se envía).
  const [show_password, set_show_password] = useState(false);
  const [show_password_confirm, set_show_password_confirm] = useState(false);
  // Observa selección actual para habilitar/deshabilitar selects y filtrar listas en cascada.
  const province_id = useWatch({ control, name: 'province_id' });
  const canton_id = useWatch({ control, name: 'canton_id' });

  // Filtra cantones por provincia elegida (datos mock locales).
  const cantons_filtered = useMemo<canton[]>(
    () => CANTONS.filter((c) => c.province_id === province_id),
    [province_id],
  );
  // Filtra distritos por cantón elegido (datos mock locales).
  const districts_filtered = useMemo<district[]>(
    () => DISTRICTS.filter((d) => d.canton_id === canton_id),
    [canton_id],
  );

  // Submit mock: por ahora solo registra en consola y avisa; cuando exista API se moverá a infrastructure/application.
  const on_submit = async (data: register_form_values) => {
    console.log('HU021 register (mock):', data);
    window.alert('Registro exitoso (mock).');
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="first_name"
          label="Nombre"
          placeholder="Tu nombre"
          error_message={errors.first_name?.message}
          {...register('first_name')}
        />
        <TextField
          id="last_name"
          label="Apellidos"
          placeholder="Tus apellidos"
          error_message={errors.last_name?.message}
          {...register('last_name')}
        />
      </div>
      <TextField
        id="email"
        type="email"
        label="Correo electrónico"
        placeholder="tu@correo.com"
        error_message={errors.email?.message}
        {...register('email')}
      />
      <TextField
        id="phone"
        label="Teléfono"
        placeholder="8888-8888"
        error_message={errors.phone?.message}
        {...register('phone')}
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
            className={`${SELECT_CLASS_NAME} pr-10`}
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
            className={`${SELECT_CLASS_NAME} pr-10`}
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="province_id"
            className="font-sans text-sm font-medium text-[#1B2B22]"
          >
            Provincia
          </label>
          <select
            id="province_id"
            className={SELECT_CLASS_NAME}
            {...register('province_id', {
              onChange: () => {
                setValue('canton_id', '', { shouldValidate: true });
                setValue('district_id', '', { shouldValidate: true });
              },
            })}
          >
            <option value="">Seleccioná</option>
            {PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {errors.province_id ? (
            <p className="mt-1 font-sans text-xs text-red-700">
              {errors.province_id.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="canton_id"
            className="font-sans text-sm font-medium text-[#1B2B22]"
          >
            Cantón
          </label>
          <select
            id="canton_id"
            className={SELECT_CLASS_NAME}
            disabled={!province_id}
            {...register('canton_id', {
              onChange: () => {
                setValue('district_id', '', { shouldValidate: true });
              },
            })}
          >
            <option value="">Seleccioná</option>
            {cantons_filtered.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.canton_id ? (
            <p className="mt-1 font-sans text-xs text-red-700">
              {errors.canton_id.message}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="district_id"
          className="font-sans text-sm font-medium text-[#1B2B22]"
        >
          Distrito
        </label>
        <select
          id="district_id"
          className={SELECT_CLASS_NAME}
          disabled={!canton_id}
          {...register('district_id')}
        >
          <option value="">Seleccioná</option>
          {districts_filtered.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        {errors.district_id ? (
          <p className="mt-1 font-sans text-xs text-red-700">
            {errors.district_id.message}
          </p>
        ) : null}
      </div>

      <TextField
        id="address_detail"
        label="Detalle de dirección"
        placeholder="Señas, edificio, casa…"
        error_message={errors.address_detail?.message}
        {...register('address_detail')}
      />

      <label className="flex items-start gap-2 font-sans text-sm text-[#1B2B22]">
        <input
          type="checkbox"
          className="mt-1"
          {...register('accepted_data_treatment')}
        />
        <span>
          Acepto el tratamiento de datos personales conforme a la política de
          privacidad.
        </span>
      </label>
      {errors.accepted_data_treatment ? (
        <p className="font-sans text-xs text-red-700">
          {errors.accepted_data_treatment.message}
        </p>
      ) : null}

      <div className="pt-2">
        <Button type="submit" full_width disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Crear cuenta'}
        </Button>
      </div>
    </form>
  );
}
