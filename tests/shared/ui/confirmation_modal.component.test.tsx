import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ConfirmationModal } from '@/shared/ui/confirmation_modal.component';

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

describe('ConfirmationModal', () => {
  it('renders content and confirms action', async () => {
    const user = userEvent.setup();
    const on_confirm = vi.fn();
    const on_cancel = vi.fn();

    render(
      <ConfirmationModal
        is_open
        title="Confirmar acción"
        message="¿Querés deshabilitar este producto?"
        confirm_label="Sí, deshabilitar"
        on_confirm={on_confirm}
        on_cancel={on_cancel}
      />,
    );

    expect(screen.getByText('Confirmar acción')).toBeInTheDocument();
    expect(
      screen.getByText('¿Querés deshabilitar este producto?'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sí, deshabilitar' }));

    expect(on_confirm).toHaveBeenCalledOnce();
    expect(on_cancel).not.toHaveBeenCalled();
  });

  it('calls cancel action', async () => {
    const user = userEvent.setup();
    const on_confirm = vi.fn();
    const on_cancel = vi.fn();

    render(
      <ConfirmationModal
        is_open
        title="Confirmar acción"
        message="¿Querés deshabilitar este producto?"
        on_confirm={on_confirm}
        on_cancel={on_cancel}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(on_cancel).toHaveBeenCalledOnce();
    expect(on_confirm).not.toHaveBeenCalled();
  });
});
