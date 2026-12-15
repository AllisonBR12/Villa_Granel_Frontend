import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { shipping_address } from '@/features/addresses/domain/shipping_address.entity';
import { AddressesManager } from '@/features/addresses/ui/addresses_manager.component';

const ADDRESSES: shipping_address[] = [
  {
    id: 'addr-1',
    recipient_name: 'María Fernández',
    phone: '8888-1234',
    street: 'Avenida Central 123',
    additional_details: 'Casa',
    province_id: 'san-jose',
    canton_id: 'sj-central',
    district_id: 'carmen',
    is_default: true,
    used_in_orders: false,
  },
  {
    id: 'addr-2',
    recipient_name: 'María Fernández',
    phone: '8888-1234',
    street: 'Urbanización Escazú, calle 4',
    additional_details: null,
    province_id: 'san-jose',
    canton_id: 'escazu',
    district_id: 'escazu-district',
    is_default: false,
    used_in_orders: true,
  },
];

describe('AddressesManager', () => {
  it('renders addresses and respects edit/delete rules', () => {
    render(<AddressesManager initial_addresses={ADDRESSES} />);

    expect(screen.getByText('Avenida Central 123 (Casa)')).toBeInTheDocument();
    expect(
      screen.getByText('Urbanización Escazú, calle 4'),
    ).toBeInTheDocument();
    expect(screen.getByText('Predeterminada')).toBeInTheDocument();
    expect(screen.getByText('Usada en pedidos')).toBeInTheDocument();

    const used_item = screen
      .getByText('Urbanización Escazú, calle 4')
      .closest('li');
    expect(used_item).not.toBeNull();
    expect(
      within(used_item as HTMLElement).queryByRole('button', {
        name: 'Editar',
      }),
    ).not.toBeInTheDocument();
    expect(
      within(used_item as HTMLElement).getByRole('button', {
        name: 'Eliminar',
      }),
    ).toBeDisabled();
    expect(
      within(used_item as HTMLElement).queryByRole('button', {
        name: 'Marcar predeterminada',
      }),
    ).not.toBeInTheDocument();
  });

  it('marks an address as default', async () => {
    const user = userEvent.setup();
    const addresses: shipping_address[] = [
      {
        ...ADDRESSES[0],
        id: 'addr-1',
        is_default: true,
        used_in_orders: false,
      },
      {
        ...ADDRESSES[1],
        id: 'addr-2',
        is_default: false,
        used_in_orders: false,
      },
    ];
    render(<AddressesManager initial_addresses={addresses} />);

    await user.click(
      screen.getByRole('button', { name: 'Marcar predeterminada' }),
    );

    const new_default_item = screen
      .getByText('Urbanización Escazú, calle 4')
      .closest('li');
    expect(new_default_item).not.toBeNull();
    expect(
      within(new_default_item as HTMLElement).getByText('Predeterminada'),
    ).toBeInTheDocument();
  });

  it('adds a new address through the form', async () => {
    const user = userEvent.setup();
    render(<AddressesManager initial_addresses={[ADDRESSES[0]]} />);

    await user.click(screen.getByRole('button', { name: 'Agregar dirección' }));
    await user.type(screen.getByLabelText('Destinatario *'), 'Juan Pérez');
    await user.type(screen.getByLabelText('Teléfono *'), '70001234');
    await user.type(
      screen.getByLabelText('Dirección *'),
      'Barrio nuevo, casa azul',
    );
    await user.selectOptions(screen.getByLabelText('Provincia *'), 'san-jose');
    await user.selectOptions(screen.getByLabelText('Cantón *'), 'sj-central');
    await user.selectOptions(screen.getByLabelText('Distrito *'), 'merced');
    await user.click(screen.getByRole('button', { name: 'Guardar dirección' }));

    expect(await screen.findByText('Dirección agregada.')).toBeInTheDocument();
    expect(screen.getByText('Barrio nuevo, casa azul')).toBeInTheDocument();
  });
});
