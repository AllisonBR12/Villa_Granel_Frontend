import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ResetPasswordForm } from '@/features/auth/ui/reset_password.component';

describe('ResetPasswordForm', () => {
  it('renders both password fields and submit button', () => {
    render(<ResetPasswordForm />);

    expect(screen.getByLabelText('Nueva contraseña')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirmar contraseña')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    ).toBeInTheDocument();
  });

  it('toggles visibility of both password fields', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm />);

    const password = screen.getByLabelText('Nueva contraseña');
    const password_confirm = screen.getByLabelText('Confirmar contraseña');

    expect(password).toHaveAttribute('type', 'password');
    expect(password_confirm).toHaveAttribute('type', 'password');

    const [show_password, show_confirm] = screen.getAllByRole('button', {
      name: 'Mostrar contraseña',
    });
    await user.click(show_password);
    await user.click(show_confirm);

    expect(password).toHaveAttribute('type', 'text');
    expect(password_confirm).toHaveAttribute('type', 'text');
  });

  it('shows validation errors when submitting empty', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm />);

    await user.click(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    );

    expect(
      await screen.findByText(
        'La contraseña debe tener al menos 8 caracteres.',
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Confirmá la contraseña.'),
    ).toBeInTheDocument();
  });

  it('shows mismatch error when passwords differ', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm />);

    await user.type(screen.getByLabelText('Nueva contraseña'), 'secreto123');
    await user.type(
      screen.getByLabelText('Confirmar contraseña'),
      'otra-clave',
    );
    await user.click(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    );

    expect(
      await screen.findByText('Las contraseñas no coinciden.'),
    ).toBeInTheDocument();
  });

  it('shows confirmation after a valid submit', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm />);

    await user.type(screen.getByLabelText('Nueva contraseña'), 'secreto123');
    await user.type(
      screen.getByLabelText('Confirmar contraseña'),
      'secreto123',
    );
    await user.click(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Contraseña actualizada (simulado). Ya podés iniciar sesión.',
    );
  });
});
