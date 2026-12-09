import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable } from '@/shared/ui/data_table.component';

type demo_row = { id: string; name: string; status: string };

const columns = [
  { key: 'name', header: 'Nombre', render: (row: demo_row) => row.name },
  { key: 'status', header: 'Estado', render: (row: demo_row) => row.status },
];

describe('DataTable', () => {
  it('renders rows with accessible headers', () => {
    render(
      <DataTable
        caption="Productos"
        columns={columns}
        rows={[{ id: '1', name: 'Avena', status: 'Activo' }]}
        row_key={(row) => row.id}
      />,
    );

    expect(
      screen.getByRole('table', { name: 'Productos' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Nombre' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Avena')).toBeInTheDocument();
    expect(screen.getByText('Activo')).toBeInTheDocument();
  });

  it('renders empty message when there are no rows', () => {
    render(
      <DataTable
        caption="Productos"
        columns={columns}
        rows={[]}
        row_key={(row) => row.id}
      />,
    );

    expect(screen.getByText('No hay datos para mostrar.')).toBeInTheDocument();
  });
});
