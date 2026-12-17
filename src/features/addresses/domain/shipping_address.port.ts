import type { shipping_address } from './shipping_address.entity';

// Puerto de repositorio para direcciones de envío (HU025): abstrae persistencia (mock hoy, API mañana).
export type shipping_address_repository = {
  // Devuelve la lista actual de direcciones (orden/filtrado lo define la implementación si aplica).
  list(): shipping_address[];
  // Guarda o actualiza una dirección según su id (reglas de negocio se aplican antes de llamar).
  save(address: shipping_address): void;
  // Elimina una dirección por id (la UI debe verificar permisos/policies antes de invocar).
  remove(address_id: string): void;
};
