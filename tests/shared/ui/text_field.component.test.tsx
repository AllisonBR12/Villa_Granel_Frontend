import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextField } from '@/shared/ui/text_field.component';

describe('TextField', () => {
  it('associates label with input', () => {
    render(<TextField id="name" name="name" label="Nombre" />);

    expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
  });

  it('shows error message and marks input invalid', () => {
    render(
      <TextField
        id="name"
        name="name"
        label="Nombre"
        error_message="El nombre es obligatorio"
      />,
    );

    const input = screen.getByLabelText('Nombre');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'name-message');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'El nombre es obligatorio',
    );
  });

  it('shows help text when there is no error', () => {
    render(
      <TextField
        id="name"
        name="name"
        label="Nombre"
        help_text="Ingresá tu nombre"
      />,
    );

    expect(screen.getByText('Ingresá tu nombre')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveAttribute(
      'aria-invalid',
      'false',
    );
  });
});
