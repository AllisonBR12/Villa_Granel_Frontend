import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useRegister } from '@/features/auth/application/use_register.hook';
import { registration_error } from '@/features/auth/domain/registration.entity';
import type { registration_port } from '@/features/auth/domain/registration.port';

const input = {
  first_name: 'Ana',
  last_name: 'Pérez',
  email: 'ana@correo.com',
  phone: '88888888',
  password: 'ClaveSegura1',
  district_code: '10101',
  signals: 'Casa',
  accepted_data_treatment: true,
};

const created = {
  id: 1,
  email: 'ana@correo.com',
  consent_at: '2026-12-30T12:00:00.000Z',
  consent_version: '1.0',
  address_id: 1,
  district_code: '10101',
  signals: 'Casa',
  is_default: true,
};

describe('useRegister', () => {
  it('returns registered client on success', async () => {
    const repository: registration_port = {
      register_client: vi.fn().mockResolvedValue(created),
    };
    const { result } = renderHook(() => useRegister({ repository }));

    await act(async () => {
      await expect(result.current.submit(input)).resolves.toEqual(created);
    });
  });

  it('rethrows registration_error unchanged and wraps unknown errors into registration_error', async () => {
    const domain_error = new registration_error(
      'VALIDATION_ERROR',
      'Datos de entrada inválidos.',
      422,
      [{ field: 'phone', message: 'Teléfono inválido' }],
    );
    const repository: registration_port = {
      register_client: vi
        .fn()
        .mockRejectedValueOnce(domain_error)
        .mockRejectedValueOnce(new Error('Error de transporte raro'))
        .mockRejectedValueOnce('fallo textual'),
    };
    const { result } = renderHook(() => useRegister({ repository }));

    await expect(result.current.submit(input)).rejects.toBe(domain_error);

    const wrapped = await result.current.submit(input).catch((e) => e);
    expect(wrapped).toBeInstanceOf(registration_error);
    expect(wrapped.code).toBe('UNEXPECTED_ERROR');
    expect(wrapped.message).toBe('Error de transporte raro');

    const wrapped_text = await result.current.submit(input).catch((e) => e);
    expect(wrapped_text).toBeInstanceOf(registration_error);
    expect(wrapped_text.message).toBe('fallo textual');
    expect(repository.register_client).toHaveBeenCalledTimes(3);
  });
});
