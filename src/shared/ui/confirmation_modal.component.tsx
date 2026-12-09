'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/shared/ui/button.component';

type confirmation_modal_props = {
  is_open: boolean;
  title: string;
  message: string;
  confirm_label?: string;
  cancel_label?: string;
  on_confirm: () => void;
  on_cancel: () => void;
};

export function ConfirmationModal({
  is_open,
  title,
  message,
  confirm_label = 'Confirmar',
  cancel_label = 'Cancelar',
  on_confirm,
  on_cancel,
}: confirmation_modal_props) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const title_id = 'confirmation-modal-title';

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (is_open && !dialog.open) dialog.showModal();
    if (!is_open && dialog.open) dialog.close();
  }, [is_open]);

  return (
    <dialog
      ref={dialog_ref}
      aria-labelledby={title_id}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        on_cancel();
      }}
      className="m-auto w-full max-w-md rounded-3xl border border-white/70 bg-[#FDF5E6]/95 p-0 text-[#1B2B22] shadow-2xl shadow-[#1B4D3E]/20 backdrop:bg-[#1B2B22]/35"
    >
      <div className="p-6 backdrop-blur-md sm:p-8">
        <h2
          id={title_id}
          className="font-display text-3xl font-semibold text-[#1B4D3E]"
        >
          {title}
        </h2>
        <p className="mt-3 font-sans text-base text-[#1B2B22]/80">{message}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={on_cancel}>
            {cancel_label}
          </Button>
          <Button variant="primary" onClick={on_confirm}>
            {confirm_label}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
