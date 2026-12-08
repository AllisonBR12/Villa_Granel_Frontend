'use client';

import { get_api_error_message } from '@/shared/api/get_api_error_message.util';

type error_page_props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: error_page_props) {
  const error_message = get_api_error_message(error);

  return (
    <main className="flex min-h-[60dvh] items-center justify-center py-10">
      <section className="w-full max-w-lg rounded-2xl border border-white/70 bg-white/50 p-8 text-center shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md">
        <p className="font-sans text-sm font-medium tracking-wide text-[#1B4D3E]/80">
          Algo salió mal
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#1B4D3E]">
          No pudimos cargar esta sección
        </h1>
        <p className="mt-4 font-sans text-base text-[#1B2B22]/80">
          {error_message}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center justify-center rounded-full border border-[#DBCBB1] bg-[#1B4D3E] px-6 py-3 font-sans text-sm font-medium text-[#FDF5E6] shadow-lg shadow-[#1B4D3E]/20 transition-opacity hover:opacity-90"
        >
          Reintentar
        </button>
      </section>
    </main>
  );
}
