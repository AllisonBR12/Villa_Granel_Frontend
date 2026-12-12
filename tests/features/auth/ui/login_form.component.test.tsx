import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LoginForm } from '@/features/auth/ui/login_form.component';

describe('LoginForm', () => {
  it('renders email and password fields', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Iniciar sesión' }),
    ).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const password = screen.getByLabelText('Contraseña');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(
      screen.getByRole('button', { name: 'Mostrar contraseña' }),
    );
    expect(password).toHaveAttribute('type', 'text');

    await user.click(
      screen.getByRole('button', { name: 'Ocultar contraseña' }),
    );
    expect(password).toHaveAttribute('type', 'password');
  });

  it('shows validation errors on empty submit without generic error', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText('El correo es obligatorio.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('La contraseña es obligatoria.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        'No pudimos iniciar sesión. Verificá tus datos e intentá de nuevo.',
      ),
    ).not.toBeInTheDocument();
  });

  it('shows a generic error after valid submit', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'cliente@villa.com',
    );
    await user.type(screen.getByLabelText('Contraseña'), 'secreto123');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText(
        'No pudimos iniciar sesión. Verificá tus datos e intentá de nuevo.',
      ),
    ).toBeInTheDocument();
  });
});
