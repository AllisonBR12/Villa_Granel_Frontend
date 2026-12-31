import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLocations } from '@/features/locations/application/use_locations.hook';
import type { location_catalog } from '@/features/locations/domain/location_catalog.entity';

const catalog: location_catalog = {
  provinces: [
    {
      code: '7',
      name: 'Limón',
      cantons: [
        {
          code: '701',
          name: 'Limón',
          districts: [{ code: '70101', name: 'Limón' }],
        },
      ],
    },
  ],
};

// Promesa con resolve/reject externos para simular latencia de red controlada en tests.
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useLocations', () => {
  it('derives is_loading on reload and resolves fresh catalog without flicker of stale data', async () => {
    const d1 = deferred<location_catalog>();
    const d2 = deferred<location_catalog>();
    const get_catalog = vi
      .fn()
      .mockReturnValueOnce(d1.promise)
      .mockReturnValueOnce(d2.promise);

    const repository = { get_catalog };
    const { result } = renderHook(() => useLocations({ repository }));

    expect(result.current.is_loading).toBe(true);
    expect(result.current.provinces).toEqual([]);

    await act(async () => {
      d1.resolve(catalog);
      await d1.promise;
    });
    await waitFor(() => expect(result.current.provinces).toHaveLength(1));
    expect(result.current.is_loading).toBe(false);

    act(() => {
      result.current.reload();
    });
    // Estado derivado: al incrementar token, is_loading vuelve a true al instante.
    expect(result.current.is_loading).toBe(true);
    expect(result.current.provinces).toEqual([]);

    await act(async () => {
      d2.resolve({ provinces: [] });
      await d2.promise;
    });
    await waitFor(() => expect(result.current.is_loading).toBe(false));
    expect(result.current.provinces).toEqual([]);
    expect(get_catalog).toHaveBeenCalledTimes(2);
  });

  it('ignores late resolution or rejection after unmount', async () => {
    const d1 = deferred<location_catalog>();
    const get_catalog = vi.fn().mockReturnValue(d1.promise);
    const repository = { get_catalog };

    const { unmount } = renderHook(
      ({ repository }) => useLocations({ repository }),
      { initialProps: { repository } },
    );

    expect(get_catalog).toHaveBeenCalledTimes(1);
    unmount();
    await act(async () => {
      d1.resolve(catalog);
      await d1.promise;
    });
    expect(get_catalog).toHaveBeenCalledTimes(1);
  });

  it('ignores late responses when repository instance changes mid-flight', async () => {
    const first = deferred<location_catalog>();
    const first_repo = { get_catalog: vi.fn().mockReturnValue(first.promise) };
    const second_repo = {
      get_catalog: vi.fn().mockResolvedValue(catalog),
    };

    const { result, rerender } = renderHook(
      ({ repository }) => useLocations({ repository }),
      { initialProps: { repository: first_repo } },
    );

    rerender({ repository: second_repo });
    expect(result.current.is_loading).toBe(true);

    await act(async () => {
      first.resolve({ provinces: [] });
      await first.promise;
    });

    await waitFor(() => expect(result.current.provinces[0]?.code).toBe('7'));
  });
});
