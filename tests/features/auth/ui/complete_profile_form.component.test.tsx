import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CompleteProfileForm } from '@/features/auth/ui/complete_profile_form.component';

const push_mock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: push_mock }),
}));

describe('CompleteProfileForm', () => {
  beforeEach(() => {
    push_mock.mockClear();
  });

  it('renders prefilled Google data and required fields', () => {
    render(<CompleteProfileForm />);

    expect(screen.getByText('María Rodríguez')).toBeInTheDocument();
    expect(screen.getByText('maria.rodriguez@gmail.com')).toBeInTheDocument();
    expect(screen.getByLabelText('Teléfono')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Completar perfil' }),
    ).toBeInTheDocument();
  });

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    render(<CompleteProfileForm />);

    await user.click(screen.getByRole('button', { name: 'Completar perfil' }));

    expect(
      await screen.findByText('El teléfono es obligatorio.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Debés aceptar el tratamiento de datos.'),
    ).toBeInTheDocument();
    expect(push_mock).not.toHaveBeenCalled();
  });

  it('submits when phone and consent are provided', async () => {
    const user = userEvent.setup();
    const alert_mock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<CompleteProfileForm />);

    await user.type(screen.getByLabelText('Teléfono'), '8888-8888');
    await user.click(
      screen.getByRole('checkbox', {
        name: /Acepto el tratamiento de datos personales/,
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Completar perfil' }));

    await vi.waitFor(() => expect(alert_mock).toHaveBeenCalledOnce());
    expect(push_mock).toHaveBeenCalledWith('/');
    alert_mock.mockRestore();
  });
});
