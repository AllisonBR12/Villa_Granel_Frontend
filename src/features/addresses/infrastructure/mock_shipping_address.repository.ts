import type { shipping_address } from '../domain/shipping_address.entity';
import type { shipping_address_repository } from '../domain/shipping_address.port';

// Semilla inicial para pruebas locales/HU025 (mock); se clona al construir el repo para no mutar el arreglo original.
const SEED_ADDRESSES: shipping_address[] = [
  {
    id: 'addr-1',
    recipient_name: 'María Fernández',
    phone: '8888-1234',
    street: 'Avenida Central 123',
    additional_details: 'Casa, portón negro',
    province_id: 'san-jose',
    canton_id: 'sj-central',
    district_id: 'carmen',
    is_default: true,
    used_in_orders: false,
  },
];

// Repositorio mock en memoria: imita save/list/remove hasta que exista API real.
export class mock_shipping_address_repository implements shipping_address_repository {
  // Estado interno mutable solo dentro de esta clase; se expone siempre como copias para evitar mutaciones externas.
  private addresses: shipping_address[] = SEED_ADDRESSES.map((address) => ({
    ...address,
  }));

  // Devuelve copias superficiales para que el consumidor no modifique el estado interno por referencia.
  list(): shipping_address[] {
    return this.addresses.map((address) => ({ ...address }));
  }

  // Si el id existe actualiza; si no, agrega. No aplica reglas de negocio (eso es responsabilidad de policy/hooks).
  save(address: shipping_address): void {
    const exists = this.addresses.some((current) => current.id === address.id);

    this.addresses = exists
      ? this.addresses.map((current) =>
          current.id === address.id ? { ...address } : current,
        )
      : [...this.addresses, { ...address }];
  }

  // Elimina por id; no valida si está en uso (validación debe hacerse antes en UI/application según reglas).
  remove(address_id: string): void {
    this.addresses = this.addresses.filter(
      (address) => address.id !== address_id,
    );
  }
}
