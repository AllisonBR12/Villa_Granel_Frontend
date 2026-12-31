'use client';

import { useCallback, useEffect, useState } from 'react';
import { get_api_error_message } from '@/shared/api/get_api_error_message.util';
import type { location_province } from '../domain/location_catalog.entity';
import type { location_catalog_port } from '../domain/location_catalog.port';

type use_locations_params = {
  // Puerto inyectado desde la composición: permite mocks en tests sin QueryClientProvider.
  repository: location_catalog_port;
};

type use_locations_result = {
  // Provincias con cantones y distritos anidados (vacío mientras carga o si falló).
  provinces: location_province[];
  is_loading: boolean;
  load_error: string | null;
  // Dispara una nueva carga sin duplicar lógica (lo usa el botón Reintentar).
  reload: () => void;
};

// Resultado asociado al repositorio y token de recarga que lo produjeron.
type settled_catalog = {
  repo: location_catalog_port;
  token: number;
  provinces: location_province[];
  error: string | null;
};

// Hook de aplicación que carga el catálogo geográfico al montar (y bajo demanda con `reload`).
// Deriva `is_loading`/`load_error` del último resultado asentado en vez de llamar setState
// sincrónico dentro del efecto (evita renders en cascada y reglas react-hooks/set-state-in-effect).
export function useLocations({
  repository,
}: use_locations_params): use_locations_result {
  const [settled, set_settled] = useState<settled_catalog | null>(null);
  // Contador que actúa como señal declarativa: al cambiar, el efecto vuelve a ejecutarse.
  const [reload_token, set_reload_token] = useState(0);

  const reload = useCallback(() => {
    set_reload_token((token) => token + 1);
  }, []);

  useEffect(() => {
    // Evita actualizar estado con respuestas tardías si el componente ya se desmontó
    // o si se disparó una recarga más nueva (el cleanup invalida esta corrida).
    let active = true;

    repository
      .get_catalog()
      .then((catalog) => {
        if (!active) return;
        set_settled({
          repo: repository,
          token: reload_token,
          provinces: catalog.provinces,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        set_settled({
          repo: repository,
          token: reload_token,
          provinces: [],
          error: get_api_error_message(error),
        });
      });

    return () => {
      active = false;
    };
  }, [repository, reload_token]);

  // Un resultado solo es vigente si pertenece al repositorio y token actuales:
  // al recargar o cambiar de repo, is_loading pasa a true sin efectos síncronos extra.
  const current_settled =
    settled && settled.repo === repository && settled.token === reload_token
      ? settled
      : null;

  return {
    provinces: current_settled?.provinces ?? [],
    is_loading: current_settled === null,
    load_error: current_settled?.error ?? null,
    reload,
  };
}
