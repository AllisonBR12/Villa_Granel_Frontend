'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { shipping_address_input } from '@/features/addresses/application/use_shipping_addresses.hook';
import {
  CANTONS,
  DISTRICTS,
  PROVINCES,
} from '@/features/addresses/domain/location_mocks';
import type { shipping_address } from '@/features/addresses/domain/shipping_address.entity';
import { Button } from '@/shared/ui/button.component';
import { TextField } from '@/shared/ui/text_field.component';

// Clases de selects con estilo glassmorphism del proyecto (coherente con el resto del front).
const SELECT_CLASS_NAME =
  'mt-1 min-h-11 w-full rounded-2xl border border-white/70 bg-white/60 px-4 py-3 font-sans text-base text-[#1B2B22] shadow-sm shadow-[#1B4D3E]/5 outline-none backdrop-blur-md focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40';

// Schema de validación del form de dirección (HU025): campos obligatorios + validación mínima de teléfono.
const address_schema = z.object({
  // Nombre de quien recibe el pedido.
  recipient_name: z
    .string()
    .min(1, 'El nombre del destinatario es obligatorio.'),
  // Teléfono mínimo para reducir errores tipográficos en el front (regla final puede ser más estricta).
  phone: z.string().min(8, 'Ingresá un teléfono válido.'),
  // Dirección principal (calle/señas).
  street: z.string().min(1, 'La dirección es obligatoria.'),
  // Detalles opcionales (apartamento, referencias).
  additional_details: z.string().optional(),
  // IDs de ubicación en cascada (provincia/cantón/distrito) desde catálogo mock.
  province_id: z.string().min(1, 'Seleccioná una provincia.'),
  canton_id: z.string().min(1, 'Seleccioná un cantón.'),
  district_id: z.string().min(1, 'Seleccioná un distrito.'),
});

// Tipo del formulario derivado del schema.
type address_form_values = z.infer<typeof address_schema>;

// Props: si llega `address` es edición; si no, alta. El submit devuelve datos listos para el hook/application.
type address_form_props = {
  // Dirección existente para precargar campos en modo edición.
  address?: shipping_address;
  // Callback al guardar: el padre aplica hooks/policies y persiste (mock) el cambio.
  on_submit: (values: shipping_address_input) => void;
  // Callback para cancelar y volver a la lista sin guardar.
  on_cancel: () => void;
};

// Formulario de dirección (HU025): maneja cascada provincia→cantón→distrito y normaliza detalles vacíos a null.
export function AddressForm({
  address,
  on_submit,
  on_cancel,
}: address_form_props) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = useForm<address_form_values>({
    resolver: zodResolver(address_schema),
    defaultValues: {
      recipient_name: address?.recipient_name ?? '',
      phone: address?.phone ?? '',
      street: address?.street ?? '',
      additional_details: address?.additional_details ?? '',
      province_id: address?.province_id ?? '',
      canton_id: address?.canton_id ?? '',
      district_id: address?.district_id ?? '',
    },
  });

  // Observa selección actual para filtrar cantones/distritos y habilitar/deshabilitar selects dependientes.
  const province_id = useWatch({ control, name: 'province_id' });
  const canton_id = useWatch({ control, name: 'canton_id' });

  // Lista filtrada de cantones según provincia elegida.
  const cantons_filtered = useMemo(
    () => CANTONS.filter((canton) => canton.province_id === province_id),
    [province_id],
  );
  // Lista filtrada de distritos según cantón elegido.
  const districts_filtered = useMemo(
    () => DISTRICTS.filter((district) => district.canton_id === canton_id),
    [canton_id],
  );

  // Envuelve handleSubmit: normaliza `additional_details` vacío a null antes de enviar al padre.
  const submit = handleSubmit((values) => {
    on_submit({
      ...values,
      additional_details: values.additional_details?.trim() || null,
    });
  });

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md"
    >
      <h2 className="font-display text-2xl font-semibold text-[#1B4D3E]">
        {address ? 'Editar dirección' : 'Nueva dirección'}
      </h2>
      <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
        Los campos con * son obligatorios.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextField
          label="Destinatario *"
          error_message={errors.recipient_name?.message}
          {...register('recipient_name')}
        />
        <TextField
          label="Teléfono *"
          error_message={errors.phone?.message}
          {...register('phone')}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Dirección *"
            error_message={errors.street?.message}
            {...register('street')}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="Detalles adicionales"
            help_text="Ejemplo: casa, número de puerta, referencias."
            {...register('additional_details')}
          />
        </div>

        <div>
          <label
            htmlFor="province_id"
            className="font-sans text-sm font-medium text-[#1B2B22]"
          >
            Provincia *
          </label>
          <select
            id="province_id"
            aria-invalid={Boolean(errors.province_id)}
            className={SELECT_CLASS_NAME}
            {...register('province_id', {
              onChange: () => {
                setValue('canton_id', '');
                setValue('district_id', '');
              },
            })}
          >
            <option value="">Seleccioná una provincia</option>
            {PROVINCES.map((province) => (
              <option key={province.id} value={province.id}>
                {province.name}
              </option>
            ))}
          </select>
          {errors.province_id?.message ? (
            <p className="mt-1 font-sans text-xs text-[#9B3D2E]" role="alert">
              {errors.province_id.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="canton_id"
            className="font-sans text-sm font-medium text-[#1B2B22]"
          >
            Cantón *
          </label>
          <select
            id="canton_id"
            aria-invalid={Boolean(errors.canton_id)}
            className={SELECT_CLASS_NAME}
            disabled={!province_id}
            {...register('canton_id', {
              onChange: () => setValue('district_id', ''),
            })}
          >
            <option value="">Seleccioná un cantón</option>
            {cantons_filtered.map((canton) => (
              <option key={canton.id} value={canton.id}>
                {canton.name}
              </option>
            ))}
          </select>
          {errors.canton_id?.message ? (
            <p className="mt-1 font-sans text-xs text-[#9B3D2E]" role="alert">
              {errors.canton_id.message}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="district_id"
            className="font-sans text-sm font-medium text-[#1B2B22]"
          >
            Distrito *
          </label>
          <select
            id="district_id"
            aria-invalid={Boolean(errors.district_id)}
            className={SELECT_CLASS_NAME}
            disabled={!canton_id}
            {...register('district_id')}
          >
            <option value="">Seleccioná un distrito</option>
            {districts_filtered.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </select>
          {errors.district_id?.message ? (
            <p className="mt-1 font-sans text-xs text-[#9B3D2E]" role="alert">
              {errors.district_id.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={on_cancel}>
          Cancelar
        </Button>
        <Button type="submit">Guardar dirección</Button>
      </div>
    </form>
  );
}
