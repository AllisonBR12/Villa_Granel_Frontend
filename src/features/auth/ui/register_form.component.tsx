'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { useRegister } from '../application/use_register.hook';
import { registration_error } from '../domain/registration.entity';
import type { registered_client } from '../domain/registration.entity';
import type { registration_port } from '../domain/registration.port';
import { useLocations } from '@/features/locations/application/use_locations.hook';
import {
  find_cantons_by_province,
  find_districts_by_canton,
} from '@/features/locations/domain/location_cascade.policy';
import type { location_catalog_port } from '@/features/locations/domain/location_catalog.port';
import { get_api_error_message } from '@/shared/api/get_api_error_message.util';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

// Esquema de registro (HU021/HU027): datos de cuenta + dirección + consentimiento obligatorio.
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
    // Teléfono de contacto; el backend valida formato final (8-15 dígitos) y se mapea su 422.
    phone: z.string().min(1, 'El teléfono es obligatorio.'),
    // Contraseña mínima por política compartida con BE (mínimo 8 caracteres).
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    // Confirmación obligatoria para evitar errores de tipeo (solo vive en el front, no se envía).
    password_confirm: z.string().min(1, 'Confirmá la contraseña.'),
    // Selección en cascada: provincia -> cantón -> distrito usando códigos oficiales como value.
    province_id: z.string().min(1, 'Seleccioná una provincia.'),
    canton_id: z.string().min(1, 'Seleccioná un cantón.'),
    district_id: z.string().min(1, 'Seleccioná un distrito.'),
    // Texto libre con señas/detalle de la dirección de envío (se envía como `signals`).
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

// Traducción de campos del backend a campos de este formulario.
// La API devuelve `district_code` y `signals`, mientras el form conserva `district_id` y `address_detail`.
// Es lista blanca: un `field` desconocido del servidor jamás se inyecta ciego en `setError`.
const SERVER_TO_FORM_FIELD: Record<string, keyof register_form_values> = {
  first_name: 'first_name',
  last_name: 'last_name',
  email: 'email',
  phone: 'phone',
  password: 'password',
  district_code: 'district_id',
  signals: 'address_detail',
  accepted_data_treatment: 'accepted_data_treatment',
};

// Clases compartidas para selects y campos custom (mantiene glassmorphism/estilo del sistema).
const SELECT_CLASS_NAME =
  'mt-1 w-full rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B2B22] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40';

type register_form_props = {
  // Puerto de ubicaciones inyectado desde la composición (UI nunca instancia HTTP repos).
  locations_repository: location_catalog_port;
  // Puerto de registro inyectado desde la composición (en tests es un mock en memoria).
  registration_repository: registration_port;
};

// Formulario de registro de cliente conectado a HU027 (catálogo real + POST público de registro).
export function RegisterForm({
  locations_repository,
  registration_repository,
}: register_form_props) {
  const {
    register,
    handleSubmit,
    control,
    resetField,
    setError,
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

  // Catálogo desde application (carga inicial, estados de carga/error y reintento).
  const {
    provinces,
    is_loading: locations_loading,
    load_error: locations_error,
    reload: reload_locations,
  } = useLocations({ repository: locations_repository });
  // Acción de alta desde application; isSubmitting de RHF gobierna el botón para no duplicar estado.
  const { submit } = useRegister({ repository: registration_repository });

  // Estado local solo para mostrar/ocultar contraseñas (no se persiste ni se envía).
  const [show_password, set_show_password] = useState(false);
  const [show_password_confirm, set_show_password_confirm] = useState(false);
  // Banner general para errores sin campo asociado (red, 500, 429 o fields no mapeables).
  const [server_error, set_server_error] = useState<string | null>(null);
  // Resultado exitoso del 201: dispara swap de vista de confirmación en la misma ruta.
  const [created_account, set_created_account] =
    useState<registered_client | null>(null);

  // Observa selección actual para habilitar/deshabilitar selects y filtrar listas en cascada.
  const province_id = useWatch({ control, name: 'province_id' });
  const canton_id = useWatch({ control, name: 'canton_id' });

  // Cantones de la provincia elegida (policy pura de dominio; vacío si aún no se eligió).
  const cantons_filtered = useMemo(
    () => find_cantons_by_province(provinces, province_id),
    [provinces, province_id],
  );
  // Distritos del cantón elegido dentro de los cantones ya filtrados por provincia.
  const districts_filtered = useMemo(
    () => find_districts_by_canton(cantons_filtered, canton_id),
    [cantons_filtered, canton_id],
  );

  // Envío real a POST /api/v1/public/auth/register vía hook de application.
  const on_submit = async (data: register_form_values) => {
    set_server_error(null);

    try {
      // Mapeo explícito form -> API: `district_id` guarda el code de 5 dígitos (`district_code`)
      // y `address_detail` se envía como `signals`. No se mandan password_confirm ni selects padre.
      const registered = await submit({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        district_code: data.district_id,
        signals: data.address_detail,
        accepted_data_treatment: data.accepted_data_treatment,
      });
      set_created_account(registered);
    } catch (error) {
      // Salvaguarda por si algo externo rompiera la normalización del hook.
      if (!(error instanceof registration_error)) {
        set_server_error(get_api_error_message(error));
        return;
      }

      // 409 trae `details: null`, por eso se identifica por `code` y se asocia directo a email.
      if (error.code === 'EMAIL_ALREADY_REGISTERED') {
        setError('email', { type: 'server', message: error.message });
        return;
      }

      // 422: mapeamos los campos conocidos y dejamos en el banner general los errores
      // sin campo destino o de otro tipo (así ningún mensaje del servidor se pierde).
      let has_unmapped_error = error.field_errors.length === 0;
      for (const detail of error.field_errors) {
        const form_field = SERVER_TO_FORM_FIELD[detail.field];
        if (form_field) {
          setError(form_field, { type: 'server', message: detail.message });
        } else {
          has_unmapped_error = true;
        }
      }

      if (has_unmapped_error) {
        set_server_error(error.message);
      }
    }
  };

  // Swap de vista en la misma ruta tras 201: el BE no emite tokens en el registro,
  // por eso NO se hace login automático sino invitación clara a iniciar sesión.
  if (created_account) {
    return (
      <div
        className="flex flex-col gap-4 rounded-2xl border border-white/70 bg-white/60 p-5 shadow-sm shadow-[#1B4D3E]/10 backdrop-blur-md"
        role="status"
      >
        <h2 className="font-display text-2xl font-semibold text-[#1B4D3E]">
          ¡Cuenta creada con éxito!
        </h2>
        <p className="font-sans text-sm text-[#1B2B22]">
          Registramos tu cuenta con el correo{' '}
          <strong className="font-semibold">{created_account.email}</strong>. Ya
          podés iniciar sesión con tu contraseña.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 w-fit items-center justify-center rounded-full border border-[#DBCBB1] bg-[#1B4D3E] px-6 py-3 font-sans text-base font-medium text-[#FDF5E6] shadow-lg shadow-[#1B4D3E]/20 hover:opacity-90"
        >
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      {/* Error global (red, 500, 429 o campos no mapeados) con rol alert para accesibilidad. */}
      {server_error ? (
        <p
          className="rounded-2xl border border-[#9B3D2E]/30 bg-white/70 px-4 py-3 font-sans text-sm text-[#9B3D2E] shadow-sm backdrop-blur-md"
          role="alert"
        >
          {server_error}
        </p>
      ) : null}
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
        type="tel"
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
            aria-invalid={Boolean(errors.password)}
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
            aria-invalid={Boolean(errors.password_confirm)}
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

      {/* Estado del catálogo geográfico: carga inicial o error recuperable con Reintentar. */}
      {locations_loading ? (
        <p
          className="rounded-2xl border border-white/60 bg-white/50 px-4 py-2 font-sans text-sm text-[#1B2B22]/80 backdrop-blur-md"
          role="status"
        >
          Cargando ubicaciones…
        </p>
      ) : null}
      {locations_error ? (
        <div
          className="flex flex-col items-start gap-2 rounded-2xl border border-white/70 bg-white/60 p-3 shadow-sm backdrop-blur-md"
          role="alert"
        >
          <p className="font-sans text-sm text-[#9B3D2E]">{locations_error}</p>
          <Button type="button" variant="secondary" onClick={reload_locations}>
            Reintentar
          </Button>
        </div>
      ) : null}
      {!locations_loading && !locations_error && provinces.length === 0 ? (
        <p
          className="rounded-2xl border border-white/60 bg-white/50 px-4 py-2 font-sans text-sm text-[#1B2B22]/80 backdrop-blur-md"
          role="status"
        >
          El catálogo de ubicaciones no está disponible en este momento.
        </p>
      ) : null}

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
            disabled={locations_loading || Boolean(locations_error)}
            aria-invalid={Boolean(errors.province_id)}
            {...register('province_id', {
              onChange: () => {
                // resetField vuelve a '' y limpia errores de hijos sin validar en falso.
                resetField('canton_id');
                resetField('district_id');
              },
            })}
          >
            <option value="">
              {locations_loading ? 'Cargando…' : 'Seleccioná'}
            </option>
            {provinces.map((p) => (
              <option key={p.code} value={p.code}>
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
            disabled={locations_loading || !province_id}
            aria-invalid={Boolean(errors.canton_id)}
            {...register('canton_id', {
              onChange: () => {
                resetField('district_id');
              },
            })}
          >
            <option value="">Seleccioná</option>
            {cantons_filtered.map((c) => (
              <option key={c.code} value={c.code}>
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
          disabled={locations_loading || !canton_id}
          aria-invalid={Boolean(errors.district_id)}
          {...register('district_id')}
        >
          <option value="">Seleccioná</option>
          {districts_filtered.map((d) => (
            <option key={d.code} value={d.code}>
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
