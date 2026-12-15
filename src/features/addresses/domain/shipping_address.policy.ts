import type { shipping_address } from './shipping_address.entity';

export function can_edit_address(address: shipping_address): boolean {
  return !address.used_in_orders;
}

export function can_delete_address(
  address: shipping_address,
  addresses: shipping_address[],
): boolean {
  if (address.used_in_orders) return false;
  if (address.is_default && addresses.length > 1) return false;
  return true;
}

export function mark_as_default(
  addresses: shipping_address[],
  address_id: string,
): shipping_address[] {
  const target = addresses.find((address) => address.id === address_id);

  if (!target || target.used_in_orders || target.is_default) return addresses;

  return addresses.map((address) => ({
    ...address,
    is_default: address.id === address_id,
  }));
}
