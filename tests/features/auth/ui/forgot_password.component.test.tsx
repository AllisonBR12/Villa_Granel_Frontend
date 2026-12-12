import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ForgotPasswordForm } from '@/features/auth/ui/forgot_password.component';

describe('ForgotPasswordForm', () => {
  it('renders email field and submit button', () => {
    render(<ForgotPasswordForm />);

    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Enviar instrucciones' }),
    ).toBeInTheDocument();
  });

  it('shows validation error when submitting empty', async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.click(
      screen.getByRole('button', { name: 'Enviar instrucciones' }),
    );

    expect(
      await screen.findByText('El correo es obligatorio.'),
    ).toBeInTheDocument();
  });

  it('shows generic confirmation after a valid submit', async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'cliente@villa.com',
    );
    await user.click(
      screen.getByRole('button', { name: 'Enviar instrucciones' }),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si el correo existe, vas a recibir instrucciones para restablecer tu contraseña.',
    );
  });
});
