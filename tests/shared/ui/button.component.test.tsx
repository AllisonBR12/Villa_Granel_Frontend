import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/shared/ui/button.component';

describe('Button', () => {
  it('renders children and handles click', async () => {
    const user = userEvent.setup();
    const on_click = vi.fn();

    render(<Button onClick={on_click}>Guardar</Button>);

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(on_click).toHaveBeenCalledOnce();
  });

  it('is disabled when disabled prop is true', async () => {
    const user = userEvent.setup();
    const on_click = vi.fn();

    render(
      <Button disabled onClick={on_click}>
        Guardar
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(on_click).not.toHaveBeenCalled();
  });

  it('uses button type by default', () => {
    render(<Button>Guardar</Button>);

    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute(
      'type',
      'button',
    );
  });
});
