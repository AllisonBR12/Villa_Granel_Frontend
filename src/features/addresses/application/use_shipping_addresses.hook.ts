import { useCallback, useState } from 'react';
import type { shipping_address } from '../domain/shipping_address.entity';
import {
  can_delete_address,
  can_edit_address,
  mark_as_default,
} from '../domain/shipping_address.policy';

export type shipping_address_input = Omit<
  shipping_address,
  'id' | 'is_default' | 'used_in_orders'
>;

export function useShippingAddresses(initial_addresses: shipping_address[]) {
  const [addresses, set_addresses] =
    useState<shipping_address[]>(initial_addresses);

  const save_address = useCallback(
    (input: shipping_address_input, address_id?: string) => {
      set_addresses((current_addresses) => {
        const current = address_id
          ? current_addresses.find((address) => address.id === address_id)
          : undefined;

        if (current && !can_edit_address(current)) return current_addresses;

        const next_address: shipping_address = {
          ...input,
          id: current?.id ?? `addr-${Date.now()}`,
          is_default:
            current?.is_default ??
            !current_addresses.some((address) => address.is_default),
          used_in_orders: current?.used_in_orders ?? false,
        };

        const base = current
          ? current_addresses.map((address) =>
              address.id === current.id ? next_address : address,
            )
          : [...current_addresses, next_address];

        return next_address.is_default
          ? mark_as_default(base, next_address.id)
          : base;
      });
    },
    [],
  );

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

  const select_default = useCallback((address_id: string) => {
    set_addresses((current_addresses) =>
      mark_as_default(current_addresses, address_id),
    );
  }, []);

  return { addresses, save_address, delete_address, select_default };
}
