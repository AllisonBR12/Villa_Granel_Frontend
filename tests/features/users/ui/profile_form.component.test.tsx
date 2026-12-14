import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { MOCK_USER_PROFILE } from '@/features/users/infrastructure/mock_user_profile';
import { ProfileForm } from '@/features/users/ui/profile_form.component';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

describe('ProfileForm', () => {
  it('renders prefilled profile data', () => {
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    expect(screen.getByLabelText('Nombre')).toHaveValue('María');
    expect(screen.getByLabelText('Apellidos')).toHaveValue('Rodríguez');
    expect(screen.getByLabelText('Teléfono')).toHaveValue('8888-8888');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue(
      'maria.rodriguez@gmail.com',
    );
  });

  it('shows validation errors when required fields are empty', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    await user.clear(screen.getByLabelText('Nombre'));
    await user.clear(screen.getByLabelText('Apellidos'));
    await user.clear(screen.getByLabelText('Teléfono'));
    await user.clear(screen.getByLabelText('Correo electrónico'));
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(
      await screen.findByText('El nombre es obligatorio.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Los apellidos son obligatorios.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('El teléfono es obligatorio.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('El correo es obligatorio.'),
    ).toBeInTheDocument();
  });

  it('shows password mismatch error', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    await user.type(screen.getByLabelText('Nueva contraseña'), 'secreto123');
    await user.type(
      screen.getByLabelText('Confirmar contraseña'),
      'otra-clave',
    );
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(
      await screen.findByText('Las contraseñas no coinciden.'),
    ).toBeInTheDocument();
  });

  it('asks for confirmation before saving and shows success', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(screen.getByText('Confirmar cambios')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sí, guardar' }));

    expect(
      await screen.findByText('Perfil actualizado correctamente.'),
    ).toBeInTheDocument();
  });

  it('does not save when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(
      screen.queryByText('Perfil actualizado correctamente.'),
    ).not.toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    const password = screen.getByLabelText('Nueva contraseña');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(
      screen.getAllByRole('button', { name: 'Mostrar contraseña' })[0],
    );

    expect(password).toHaveAttribute('type', 'text');
  });

  it('shows an error message when the mock update fails', async () => {
    const user = userEvent.setup();
    render(<ProfileForm profile={MOCK_USER_PROFILE} />);

    const email = screen.getByLabelText('Correo electrónico');
    await user.clear(email);
    await user.type(email, 'error@villa.com');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await user.click(screen.getByRole('button', { name: 'Sí, guardar' }));

    expect(
      await screen.findByText(
        'No pudimos actualizar tu perfil. Intentá de nuevo.',
      ),
    ).toBeInTheDocument();
  });
});
