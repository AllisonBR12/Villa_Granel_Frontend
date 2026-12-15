import type { shipping_address } from '../domain/shipping_address.entity';
import type { shipping_address_repository } from '../domain/shipping_address.port';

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

export class mock_shipping_address_repository implements shipping_address_repository {
  private addresses: shipping_address[] = SEED_ADDRESSES.map((address) => ({
    ...address,
  }));

  list(): shipping_address[] {
    return this.addresses.map((address) => ({ ...address }));
  }

  save(address: shipping_address): void {
    const exists = this.addresses.some((current) => current.id === address.id);

    this.addresses = exists
      ? this.addresses.map((current) =>
          current.id === address.id ? { ...address } : current,
        )
      : [...this.addresses, { ...address }];
  }

  remove(address_id: string): void {
    this.addresses = this.addresses.filter(
      (address) => address.id !== address_id,
    );
  }
}
