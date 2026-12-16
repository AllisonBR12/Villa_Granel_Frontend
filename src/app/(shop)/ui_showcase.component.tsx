'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button.component';
import { ConfirmationModal } from '@/shared/ui/confirmation_modal.component';
import {
  DataTable,
  type data_table_column,
} from '@/shared/ui/data_table.component';
import { TextField } from '@/shared/ui/text_field.component';

type demo_row = { id: string; name: string; status: string };

const DEMO_COLUMNS: data_table_column<demo_row>[] = [
  { key: 'name', header: 'Nombre', render: (row) => row.name },
  { key: 'status', header: 'Estado', render: (row) => row.status },
];

const DEMO_ROWS: demo_row[] = [
  { id: '1', name: 'Almendras', status: 'Activo' },
  { id: '2', name: 'Pasas', status: 'Activo' },
  { id: '3', name: 'Avena', status: 'Activo' },
];

export function UIShowcase() {
  const [is_modal_open, set_is_modal_open] = useState(false);
  const [last_action, set_last_action] = useState('Ninguna');

  return (
    <section className="rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
      <h2 className="font-display text-3xl font-semibold text-[#1B4D3E]">
        Componentes base
      </h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <TextField
          id="demo-name"
          name="demo_name"
          label="Nombre del producto"
          placeholder="Ej. Almendras"
          help_text="Campo de ejemplo para validar legibilidad y foco."
        />
        <div className="flex flex-col gap-3">
          <p className="font-sans text-sm text-[#1B2B22]/80">
            Última acción: {last_action}
          </p>
          <div>
            <Button onClick={() => set_is_modal_open(true)}>
              Deshabilitar producto
            </Button>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <DataTable
          caption="Productos de ejemplo"
          columns={DEMO_COLUMNS}
          rows={DEMO_ROWS}
          row_key={(row) => row.id}
        />
      </div>
      <ConfirmationModal
        is_open={is_modal_open}
        title="Confirmar acción"
        message="¿Querés deshabilitar este producto? Esta acción requiere confirmación."
        confirm_label="Sí, deshabilitar"
        on_cancel={() => {
          set_is_modal_open(false);
          set_last_action('Cancelada');
        }}
        on_confirm={() => {
          set_is_modal_open(false);
          set_last_action('Confirmada');
        }}
      />
    </section>
  );
}
