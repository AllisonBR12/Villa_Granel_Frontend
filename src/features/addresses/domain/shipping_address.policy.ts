import type { shipping_address } from './shipping_address.entity';

// Regla HU025: una dirección usada en pedidos anteriores no se puede editar para no cambiar historial.
export function can_edit_address(address: shipping_address): boolean {
  return !address.used_in_orders;
}

// Regla HU025: no se puede borrar si fue usada en pedidos; además, si es la única forma de tener predeterminada
// con otras direcciones, se evita dejar al usuario sin opciones claras (regla de UI/negocio aplicada en front).
export function can_delete_address(
  address: shipping_address,
  addresses: shipping_address[],
): boolean {
  if (address.used_in_orders) return false;
  if (address.is_default && addresses.length > 1) return false;
  return true;
}

// Marca una dirección como predeterminada y desmarca las demás (solo si la objetivo existe, no fue usada y no era ya la default).
export function mark_as_default(
  addresses: shipping_address[],
  address_id: string,
): shipping_address[] {
  const target = addresses.find((address) => address.id === address_id);

  // Si no existe, ya fue usada, o ya es predeterminada, no se hace ningún cambio (inmutabilidad del resultado).
  if (!target || target.used_in_orders || target.is_default) return addresses;

  return addresses.map((address) => ({
    ...address,
    is_default: address.id === address_id,
  }));
}
