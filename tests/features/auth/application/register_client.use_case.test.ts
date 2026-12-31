import { describe, expect, it, vi } from 'vitest';
import { register_client } from '@/features/auth/application/register_client.use_case';
import {
  registration_error,
  type registered_client,
} from '@/features/auth/domain/registration.entity';
import type { registration_port } from '@/features/auth/domain/registration.port';

const result_fixture: registered_client = {
  id: 1,
  email: 'ana@correo.com',
  consent_at: '2026-12-30T12:00:00.000Z',
  consent_version: '1.0',
  address_id: 2,
  district_code: '21013',
  signals: 'Frente al parque',
  is_default: true,
};

describe('register_client use case', () => {
  it('normalizes business text fields (email lowercase, trims) and NEVER trims password', async () => {
    const repository: registration_port = {
      register_client: vi.fn().mockResolvedValue(result_fixture),
    };

    const result = await register_client(repository, {
      first_name: '  Ana  ',
      last_name: '  Pérez ',
      email: '  ANA@Correo.com ',
      phone: ' 8888-8888 ',
      password: '  ClaveSecreta  ',
      district_code: ' 21013 ',
      signals: '  Frente al parque  ',
      accepted_data_treatment: true,
      consent_version: '2.0',
    });

    expect(result).toBe(result_fixture);
    expect(repository.register_client).toHaveBeenCalledWith({
      first_name: 'Ana',
      last_name: 'Pérez',
      email: 'ana@correo.com',
      phone: '8888-8888',
      password: '  ClaveSecreta  ',
      district_code: '21013',
      signals: 'Frente al parque',
      accepted_data_treatment: true,
      consent_version: '2.0',
    });
  });

  it('propagates registration_error from port untouched', async () => {
    const domain_error = new registration_error(
      'EMAIL_ALREADY_REGISTERED',
      'Ya existe una cuenta con ese correo electrónico.',
      409,
    );
    const repository: registration_port = {
      register_client: vi.fn().mockRejectedValue(domain_error),
    };

    await expect(
      register_client(repository, {
        first_name: 'Ana',
        last_name: 'Pérez',
        email: 'ana@correo.com',
        phone: '88888888',
        password: 'ClaveSegura1',
        district_code: '10101',
        signals: 'Casa',
        accepted_data_treatment: true,
      }),
    ).rejects.toBe(domain_error);
  });
});
