import { useCallback, useState } from 'react';
import type { shipping_address } from '../domain/shipping_address.entity';
import {
  can_delete_address,
  can_edit_address,
  mark_as_default,
} from '../domain/shipping_address.policy';

// Datos que viene del formulario para crear/editar una dirección (sin id ni flags de sistema).
export type shipping_address_input = Omit<
  shipping_address,
  'id' | 'is_default' | 'used_in_orders'
>;

// Hook de aplicación (HU025): mantiene lista en estado local, aplica policies y expone acciones CRUD simples.
export function useShippingAddresses(initial_addresses: shipping_address[]) {
  // Estado local de direcciones (fuente de verdad en el front mientras no haya API).
  const [addresses, set_addresses] =
    useState<shipping_address[]>(initial_addresses);

  // Crea o actualiza una dirección; si está marcada como usada en pedidos, bloquea edición vía policy.
  const save_address = useCallback(
    (input: shipping_address_input, address_id?: string) => {
      set_addresses((current_addresses) => {
        // Si viene address_id, buscamos la existente para respetar reglas y conservar campos de sistema.
        const current = address_id
          ? current_addresses.find((address) => address.id === address_id)
          : undefined;

        // Si existe y no se puede editar (usada en pedidos), no cambia nada.
        if (current && !can_edit_address(current)) return current_addresses;

        // Construye el siguiente objeto: preserva id/flags cuando edita, o genera id mock y defaults razonables al crear.
        const next_address: shipping_address = {
          ...input,
          id: current?.id ?? `addr-${Date.now()}`,
          is_default:
            current?.is_default ??
            !current_addresses.some((address) => address.is_default),
          used_in_orders: current?.used_in_orders ?? false,
        };

        // Reemplaza o agrega en la lista base.
        const base = current
          ? current_addresses.map((address) =>
              address.id === current.id ? next_address : address,
            )
          : [...current_addresses, next_address];

        // Si quedó marcada como default, asegura que sea la única (regla de dominio via mark_as_default).
        return next_address.is_default
          ? mark_as_default(base, next_address.id)
          : base;
      });
    },
    [],
  );

  // Elimina una dirección solo si la policy lo permite (no usada, y cuida el caso de ser la única default si aplica).
  const delete_address = useCallback((address_id: string) => {
    set_addresses((current_addresses) => {
      const current = current_addresses.find(
        (address) => address.id === address_id,
      );
      if (!current || !can_delete_address(current, current_addresses))
        return current_addresses;
      return current_addresses.filter((address) => address.id !== address_id);
    });
  }, []);

  // Cambia la dirección predeterminada usando la regla de dominio (no toca usadas, etc.).
  const select_default = useCallback((address_id: string) => {
    set_addresses((current_addresses) =>
      mark_as_default(current_addresses, address_id),
    );
  }, []);

  // Expone estado y acciones para la UI de direcciones.
  return { addresses, save_address, delete_address, select_default };
}
