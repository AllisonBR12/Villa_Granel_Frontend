import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { registered_client } from '@/features/auth/domain/registration.entity';
import { registration_error } from '@/features/auth/domain/registration.entity';
import type { registration_port } from '@/features/auth/domain/registration.port';
import { RegisterForm } from '@/features/auth/ui/register_form.component';
import type { location_catalog } from '@/features/locations/domain/location_catalog.entity';
import type { location_catalog_port } from '@/features/locations/domain/location_catalog.port';

// Catálogo de prueba con códigos oficiales (provincia 1 dígito, cantón 3, distrito 5).
// Incluye nombres repetidos entre niveles ('San José') a propósito para forzar consultas con within().
const catalog_fixture: location_catalog = {
  provinces: [
    {
      code: '1',
      name: 'San José',
      cantons: [
        {
          code: '101',
          name: 'San José',
          districts: [
            { code: '10101', name: 'Carmen' },
            { code: '10102', name: 'Merced' },
          ],
        },
        {
          code: '102',
          name: 'Escazú',
          districts: [{ code: '10201', name: 'Escazú' }],
        },
      ],
    },
    {
      code: '2',
      name: 'Alajuela',
      cantons: [
        {
          code: '201',
          name: 'Alajuela',
          districts: [{ code: '20101', name: 'Alajuela' }],
        },
      ],
    },
  ],
};

const registered_fixture: registered_client = {
  id: 7,
  email: 'ana@correo.com',
  consent_at: '2026-12-30T12:00:00.000Z',
  consent_version: '1.0',
  address_id: 3,
  district_code: '10101',
  signals: 'Casa verde, portón celeste',
  is_default: true,
};

function build_locations_repository(
  overrides: Partial<location_catalog_port> = {},
): location_catalog_port {
  return {
    get_catalog: vi.fn().mockResolvedValue(catalog_fixture),
    ...overrides,
  };
}

function build_registration_repository(
  overrides: Partial<registration_port> = {},
): registration_port {
  return {
    register_client: vi.fn().mockResolvedValue(registered_fixture),
    ...overrides,
  };
}

// Completa todos los campos válidos tras esperar a que cargue el catálogo real (fake).
async function fill_valid_form(user: ReturnType<typeof userEvent.setup>) {
  const province_select = screen.getByLabelText('Provincia');
  await within(province_select).findByRole('option', { name: 'Alajuela' });

  await user.type(screen.getByLabelText('Nombre'), 'Ana');
  await user.type(screen.getByLabelText('Apellidos'), 'Pérez');
  await user.type(
    screen.getByLabelText('Correo electrónico'),
    'ANA@Correo.com',
  );
  await user.type(screen.getByLabelText('Teléfono'), '88888888');
  await user.type(screen.getByLabelText('Contraseña'), 'ClaveSegura1');
  await user.type(
    screen.getByLabelText('Confirmar contraseña'),
    'ClaveSegura1',
  );
  await user.selectOptions(province_select, '1');
  await user.selectOptions(screen.getByLabelText('Cantón'), '101');
  await user.selectOptions(screen.getByLabelText('Distrito'), '10101');
  await user.type(
    screen.getByLabelText('Detalle de dirección'),
    'Casa verde, portón celeste',
  );
  await user.click(screen.getByRole('checkbox'));
}

describe('RegisterForm', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders key fields', () => {
    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={build_registration_repository()}
      />,
    );

    expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
    expect(screen.getByLabelText('Apellidos')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Teléfono')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirmar contraseña')).toBeInTheDocument();
    expect(screen.getByLabelText('Provincia')).toBeInTheDocument();
    expect(screen.getByLabelText('Detalle de dirección')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Crear cuenta' }),
    ).toBeInTheDocument();
  });

  it('shows validation errors on empty submit without calling the API or window.alert', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const alert_spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const registration_repository = build_registration_repository();

    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={registration_repository}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText('El nombre es obligatorio.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('El correo es obligatorio.'),
    ).toBeInTheDocument();
    expect(alert_spy).not.toHaveBeenCalled();
    expect(registration_repository.register_client).not.toHaveBeenCalled();
  });

  it('filters cantons and districts in cascade and resets children on parent change', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={build_registration_repository()}
      />,
    );

    const province_select = screen.getByLabelText('Provincia');
    const canton_select = screen.getByLabelText('Cantón');
    const district_select = screen.getByLabelText('Distrito');

    expect(canton_select).toBeDisabled();
    expect(district_select).toBeDisabled();

    await within(province_select).findByRole('option', {
      name: 'San José',
    });
    await user.selectOptions(province_select, '1');

    expect(canton_select).toBeEnabled();
    expect(
      within(canton_select).getByRole('option', { name: 'Escazú' }),
    ).toBeInTheDocument();
    expect(
      within(canton_select).queryByRole('option', { name: 'Alajuela' }),
    ).not.toBeInTheDocument();

    await user.selectOptions(canton_select, '101');
    expect(district_select).toBeEnabled();
    expect(
      within(district_select).getByRole('option', { name: 'Carmen' }),
    ).toBeInTheDocument();
    expect(
      within(district_select).queryByRole('option', { name: 'Alajuela' }),
    ).not.toBeInTheDocument();

    await user.selectOptions(district_select, '10101');
    expect(district_select).toHaveValue('10101');

    // Cambiar provincia limpia cantón y distrito sin dejar valores de la provincia anterior.
    await user.selectOptions(province_select, '2');
    expect(canton_select).toHaveValue('');
    expect(district_select).toHaveValue('');
    expect(
      within(canton_select).getByRole('option', { name: 'Alajuela' }),
    ).toBeInTheDocument();
  });

  it('submits exact API payload and shows success confirmation with /login link', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const alert_spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const registration_repository = build_registration_repository();

    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={registration_repository}
      />,
    );

    await fill_valid_form(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText('¡Cuenta creada con éxito!'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('ana@correo.com');
    expect(
      screen.getByRole('link', { name: 'Ir a iniciar sesión' }),
    ).toHaveAttribute('href', '/login');
    expect(alert_spy).not.toHaveBeenCalled();

    // toEqual verifica igualdad EXACTA: si aparece password_confirm/province_id falla.
    expect(registration_repository.register_client).toHaveBeenCalledWith({
      first_name: 'Ana',
      last_name: 'Pérez',
      email: 'ana@correo.com',
      phone: '88888888',
      password: 'ClaveSegura1',
      district_code: '10101',
      signals: 'Casa verde, portón celeste',
      accepted_data_treatment: true,
    });
    expect(
      vi.mocked(registration_repository.register_client).mock.calls[0][0],
    ).not.toHaveProperty('password_confirm');
  });

  it('shows 409 EMAIL_ALREADY_REGISTERED as a field error under email', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const registration_repository = build_registration_repository({
      register_client: vi
        .fn()
        .mockRejectedValue(
          new registration_error(
            'EMAIL_ALREADY_REGISTERED',
            'Ya existe una cuenta con ese correo electrónico.',
            409,
          ),
        ),
    });

    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={registration_repository}
      />,
    );

    await fill_valid_form(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() =>
      expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute(
        'aria-invalid',
        'true',
      ),
    );
    expect(
      screen.getByText('Ya existe una cuenta con ese correo electrónico.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('¡Cuenta creada con éxito!'),
    ).not.toBeInTheDocument();
  });

  it('maps 422 details (district_code and signals) to district and address inputs', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const registration_repository = build_registration_repository({
      register_client: vi.fn().mockRejectedValue(
        new registration_error(
          'VALIDATION_ERROR',
          'Datos de entrada inválidos.',
          422,
          [
            {
              field: 'district_code',
              message: 'El distrito seleccionado no está disponible.',
            },
            {
              field: 'signals',
              message: 'Las señas son obligatorias.',
            },
          ],
        ),
      ),
    });

    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={registration_repository}
      />,
    );

    await fill_valid_form(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText('El distrito seleccionado no está disponible.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Las señas son obligatorias.')).toBeInTheDocument();
    expect(screen.getByLabelText('Distrito')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('shows general banner when 422 reports an unmapped field', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const registration_repository = build_registration_repository({
      register_client: vi.fn().mockRejectedValue(
        new registration_error(
          'VALIDATION_ERROR',
          'Datos de entrada inválidos.',
          422,
          [
            {
              field: 'consent_version',
              message: 'La versión del consentimiento no es válida.',
            },
          ],
        ),
      ),
    });

    render(
      <RegisterForm
        locations_repository={build_locations_repository()}
        registration_repository={registration_repository}
      />,
    );

    await fill_valid_form(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Datos de entrada inválidos.',
    );
  });

  it.each([
    [
      new registration_error(
        'NETWORK_ERROR',
        'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
        0,
      ),
      'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
    ],
    [
      new registration_error(
        'INTERNAL_ERROR',
        'Ocurrió un error inesperado. Intenta de nuevo más tarde.',
        500,
      ),
      'Ocurrió un error inesperado. Intenta de nuevo más tarde.',
    ],
    [new Error('Fallo genérico inesperado'), 'Fallo genérico inesperado'],
  ])(
    'shows accessible general alert for non-field failures (%s)',
    async (rejection, expected_message) => {
      // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
      // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
      const user = userEvent.setup({ delay: null });
      const registration_repository = build_registration_repository({
        register_client: vi.fn().mockRejectedValue(rejection),
      });

      render(
        <RegisterForm
          locations_repository={build_locations_repository()}
          registration_repository={registration_repository}
        />,
      );

      await fill_valid_form(user);
      await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        expected_message,
      );
      expect(
        screen.queryByText('¡Cuenta creada con éxito!'),
      ).not.toBeInTheDocument();
    },
  );

  it('shows catalog load error and retries loading on Reintentar click', async () => {
    // delay: null evita setTimeout por tecla: con muchos campos y workers jsdom en paralelo,
    // los timers reales inflan el test por encima del timeout de 5s sin aportar realismo extra.
    const user = userEvent.setup({ delay: null });
    const get_catalog = vi
      .fn()
      .mockRejectedValueOnce(
        new Error(
          'No se pudo cargar el catálogo de ubicaciones. Intentá de nuevo.',
        ),
      )
      .mockResolvedValueOnce(catalog_fixture);

    render(
      <RegisterForm
        locations_repository={{ get_catalog }}
        registration_repository={build_registration_repository()}
      />,
    );

    expect(
      await screen.findByText(
        'No se pudo cargar el catálogo de ubicaciones. Intentá de nuevo.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Provincia')).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    await within(screen.getByLabelText('Provincia')).findByRole('option', {
      name: 'San José',
    });
    expect(get_catalog).toHaveBeenCalledTimes(2);
    expect(
      screen.queryByText(
        'No se pudo cargar el catálogo de ubicaciones. Intentá de nuevo.',
      ),
    ).not.toBeInTheDocument();
  });

  it('shows informative message when catalog returns zero provinces', async () => {
    render(
      <RegisterForm
        locations_repository={build_locations_repository({
          get_catalog: vi.fn().mockResolvedValue({ provinces: [] }),
        })}
        registration_repository={build_registration_repository()}
      />,
    );

    expect(
      await screen.findByText(
        'El catálogo de ubicaciones no está disponible en este momento.',
      ),
    ).toBeInTheDocument();
  });
});
