import { describe, expect, it } from 'vitest';
import type { shipping_address } from '@/features/addresses/domain/shipping_address.entity';
import {
  can_delete_address,
  can_edit_address,
  mark_as_default,
} from '@/features/addresses/domain/shipping_address.policy';

const base: shipping_address = {
  id: 'a1',
  recipient_name: 'María',
  phone: '8888-1234',
  street: 'Calle 1',
  additional_details: null,
  province_id: 'san-jose',
  canton_id: 'sj-central',
  district_id: 'carmen',
  is_default: true,
  used_in_orders: false,
};

describe('shipping_address policy', () => {
  it('blocks edit when address was used in orders', () => {
    expect(can_edit_address({ ...base, used_in_orders: true })).toBe(false);
    expect(can_edit_address(base)).toBe(true);
  });

  it('blocks delete when used in orders or when it is the only default among others', () => {
    const other = { ...base, id: 'a2', is_default: false };
    expect(can_delete_address({ ...base, used_in_orders: true }, [base])).toBe(
      false,
    );
    expect(can_delete_address(base, [base, other])).toBe(false);
    expect(can_delete_address(other, [base, other])).toBe(true);
    expect(can_delete_address(base, [base])).toBe(true);
  });

  it('marks a single address as default and ignores invalid targets', () => {
    const a = { ...base, id: 'a1', is_default: true };
    const b = { ...base, id: 'a2', is_default: false };
    const used = { ...base, id: 'a3', is_default: false, used_in_orders: true };
    const list = [a, b, used];

    const result = mark_as_default(list, 'a2');

    expect(result.find((x) => x.id === 'a1')?.is_default).toBe(false);
    expect(result.find((x) => x.id === 'a2')?.is_default).toBe(true);
    expect(result.find((x) => x.id === 'a3')?.is_default).toBe(false);
    expect(mark_as_default(list, 'a1')).toBe(list);
    expect(mark_as_default(list, 'a3')).toBe(list);
  });
});
