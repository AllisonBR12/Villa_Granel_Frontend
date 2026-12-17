'use client';

import { useState } from 'react';
import {
  useShippingAddresses,
  type shipping_address_input,
} from '../application/use_shipping_addresses.hook';
import {
  CANTONS,
  DISTRICTS,
  PROVINCES,
} from '@/features/addresses/domain/location_mocks';
import type { shipping_address } from '@/features/addresses/domain/shipping_address.entity';
import {
  can_delete_address,
  can_edit_address,
} from '../domain/shipping_address.policy';
import { AddressForm } from './address_form.component';
import { Button } from '@/shared/ui/button.component';

// Props del gestor: recibe las direcciones iniciales (mock o cargadas) para hidratar el estado del hook.
type addresses_manager_props = {
  initial_addresses: shipping_address[];
};

// Construye un texto legible de ubicación a partir de los IDs (busca nombres en mocks de locations).
function location_label(address: shipping_address): string {
  const province = PROVINCES.find(
    (item) => item.id === address.province_id,
  )?.name;
  const canton = CANTONS.find((item) => item.id === address.canton_id)?.name;
  const district = DISTRICTS.find(
    (item) => item.id === address.district_id,
  )?.name;
  return [district, canton, province].filter(Boolean).join(', ');
}

// Componente principal de gestión de direcciones (HU025): lista, alta/edición en vista swap y acciones con feedback.
export function AddressesManager({
  initial_addresses,
}: addresses_manager_props) {
  // Hook de aplicación: maneja estado local y aplica policies al guardar/borrar/marcar default.
  const { addresses, save_address, delete_address, select_default } =
    useShippingAddresses(initial_addresses);
  // Controla si se muestra el form (null = lista, 'new' = alta, objeto = edición).
  const [editing, set_editing] = useState<shipping_address | 'new' | null>(
    null,
  );
  // Mensaje breve de feedback para acciones exitosas (se limpia al abrir formularios).
  const [feedback, set_feedback] = useState<string | null>(null);

  // Abre el formulario en modo alta y limpia feedback previo.
  const open_new = () => {
    set_feedback(null);
    set_editing('new');
  };

  // Abre el formulario precargando la dirección seleccionada.
  const open_edit = (address: shipping_address) => {
    set_feedback(null);
    set_editing(address);
  };

  // Cierra el formulario sin guardar cambios.
  const close_form = () => set_editing(null);

  // Guarda (alta o edición según editing) y muestra mensaje acorde.
  const handle_submit = (values: shipping_address_input) => {
    const address_id = editing && editing !== 'new' ? editing.id : undefined;
    save_address(values, address_id);
    set_feedback(address_id ? 'Dirección actualizada.' : 'Dirección agregada.');
    set_editing(null);
  };

  // Elimina solo si la policy lo permite; si no, no hace nada (la UI deshabilita botones según can_delete_address).
  const handle_delete = (address: shipping_address) => {
    if (!can_delete_address(address, addresses)) return;
    delete_address(address.id);
    set_feedback('Dirección eliminada.');
  };

  // Marca como predeterminada y confirma con feedback.
  const handle_default = (address: shipping_address) => {
    select_default(address.id);
    set_feedback('Dirección predeterminada actualizada.');
  };

  if (editing) {
    return (
      <AddressForm
        address={editing === 'new' ? undefined : editing}
        on_submit={handle_submit}
        on_cancel={close_form}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {feedback ? (
        <p
          className="rounded-md border border-white/60 bg-white/60 px-3 py-2 font-sans text-sm text-[#1B4D3E]"
          role="status"
        >
          {feedback}
        </p>
      ) : null}

      {addresses.length === 0 ? (
        <p className="rounded-2xl border border-white/60 bg-white/35 px-4 py-6 text-center font-sans text-sm text-[#1B2B22]/80 backdrop-blur-md">
          No tenés direcciones guardadas todavía.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {addresses.map((address) => {
            const editable = can_edit_address(address);
            const deletable = can_delete_address(address, addresses);
            const can_set_default =
              !address.is_default && !address.used_in_orders;
            return (
              <li
                key={address.id}
                className="rounded-2xl border border-white/70 bg-white/45 p-4 shadow-sm shadow-[#1B4D3E]/5 backdrop-blur-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-sans text-base font-semibold text-[#1B2B22]">
                        {address.recipient_name}
                      </p>
                      {address.is_default ? (
                        <span className="rounded-full border border-[#DBCBB1] bg-[#1B4D3E]/10 px-2 py-0.5 font-sans text-xs font-medium text-[#1B4D3E]">
                          Predeterminada
                        </span>
                      ) : null}
                      {address.used_in_orders ? (
                        <span className="rounded-full border border-white/70 bg-white/60 px-2 py-0.5 font-sans text-xs text-[#1B2B22]/70">
                          Usada en pedidos
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 font-sans text-sm text-[#1B2B22]/80">
                      {address.phone}
                    </p>
                    <p className="mt-1 font-sans text-sm text-[#1B2B22]/80">
                      {address.street}
                      {address.additional_details
                        ? ` (${address.additional_details})`
                        : ''}
                    </p>
                    <p className="mt-1 font-sans text-xs text-[#1B2B22]/65">
                      {location_label(address)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {can_set_default ? (
                      <Button
                        variant="ghost"
                        onClick={() => handle_default(address)}
                      >
                        Marcar predeterminada
                      </Button>
                    ) : null}
                    {editable ? (
                      <Button
                        variant="secondary"
                        onClick={() => open_edit(address)}
                      >
                        Editar
                      </Button>
                    ) : null}
                    <Button
                      variant="ghost"
                      onClick={() => handle_delete(address)}
                      disabled={!deletable}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div>
        <Button onClick={open_new}>Agregar dirección</Button>
      </div>
    </div>
  );
}
