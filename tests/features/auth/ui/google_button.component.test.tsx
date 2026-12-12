import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GoogleButton } from '@/features/auth/ui/google_button.component';

const push_mock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: push_mock }),
}));

describe('GoogleButton', () => {
  beforeEach(() => {
    push_mock.mockClear();
  });

  it('renders the Google action', () => {
    render(<GoogleButton />);

    expect(
      screen.getByRole('button', { name: 'Continuar con Google' }),
    ).toBeInTheDocument();
  });

  it('navigates to complete profile on click', async () => {
    const user = userEvent.setup();
    render(<GoogleButton />);

    await user.click(
      screen.getByRole('button', { name: 'Continuar con Google' }),
    );

    expect(push_mock).toHaveBeenCalledWith('/complete-profile');
  });
});
