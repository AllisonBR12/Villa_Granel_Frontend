import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn.util';

export type data_table_column<T> = {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
};

type data_table_props<T> = {
  caption: string;
  columns: data_table_column<T>[];
  rows: T[];
  row_key: (row: T) => string;
  empty_message?: string;
  className?: string;
};

export function DataTable<T>({
  caption,
  columns,
  rows,
  row_key,
  empty_message = 'No hay datos para mostrar.',
  className,
}: data_table_props<T>) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-2xl border border-white/70 bg-white/45 shadow-lg shadow-[#1B4D3E]/10 backdrop-blur-md',
        className,
      )}
    >
      <table className="min-w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-[#1B4D3E]/10">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-4 py-3 font-sans text-sm font-semibold text-[#1B4D3E]"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-6 font-sans text-sm text-[#1B2B22]/80"
              >
                {empty_message}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row_key(row)} className="border-t border-white/60">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-4 py-3 font-sans text-sm text-[#1B2B22]"
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
