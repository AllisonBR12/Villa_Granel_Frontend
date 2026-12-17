'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

// Versión del consentimiento de datos que se guarda junto al perfil (HU023); se envía en el submit mock.
const DATA_CONSENT_VERSION = 'v1';

// Schema del perfil a completar tras login con Google: exige teléfono y aceptación de datos.
const profile_schema = z.object({
  // Teléfono obligatorio para poder coordinar pedidos/checkout según reglas del producto.
  phone: z.string().min(1, 'El teléfono es obligatorio.'),
  // Consentimiento debe ser true para poder guardar el perfil completo.
  accepted_data_treatment: z.literal(true, {
    error: 'Debés aceptar el tratamiento de datos.',
  }),
});

// Tipo del form inferido del schema.
type profile_form_values = z.infer<typeof profile_schema>;

// Datos mock del perfil de Google (se reemplazarán por datos reales del proveedor/flujo OAuth).
const GOOGLE_PROFILE = {
  first_name: 'María',
  last_name: 'Rodríguez',
  email: 'maria.rodriguez@gmail.com',
};

// Formulario "Completar perfil" (HU023): muestra datos de Google y pide teléfono + consentimiento antes de continuar.
export function CompleteProfileForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<profile_form_values>({
    resolver: zodResolver(profile_schema),
    defaultValues: {
      phone: '',
      accepted_data_treatment: false as unknown as true,
    },
  });

  // Submit mock: registra datos + versión de consentimiento + timestamp; luego navega al inicio.
  const on_submit = async (data: profile_form_values) => {
    console.log('HU023 complete profile (mock):', {
      ...data,
      data_consent_version: DATA_CONSENT_VERSION,
      profile_completed_at: new Date().toISOString(),
    });
    window.alert('Perfil completado (simulado).');
    router.push('/');
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(on_submit)}
      noValidate
    >
      <div className="rounded-2xl border border-white/60 bg-white/40 p-4 backdrop-blur-md">
        <p className="font-sans text-sm font-medium text-[#1B4D3E]">
          {GOOGLE_PROFILE.first_name} {GOOGLE_PROFILE.last_name}
        </p>
        <p className="font-sans text-sm text-[#1B2B22]/80">
          {GOOGLE_PROFILE.email}
        </p>
      </div>
      <TextField
        id="phone"
        label="Teléfono"
        placeholder="8888-8888"
        help_text="Lo usamos para coordinar tu pedido."
        error_message={errors.phone?.message}
        {...register('phone')}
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
          {isSubmitting ? 'Guardando…' : 'Completar perfil'}
        </Button>
      </div>
    </form>
  );
}
