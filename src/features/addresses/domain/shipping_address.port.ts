import type { shipping_address } from './shipping_address.entity';

export type shipping_address_repository = {
  list(): shipping_address[];
  save(address: shipping_address): void;
  remove(address_id: string): void;
};
