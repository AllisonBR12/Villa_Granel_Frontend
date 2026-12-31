'use client';

import { useCallback } from 'react';
import { get_api_error_message } from '@/shared/api/get_api_error_message.util';
import {
  registration_error,
  type register_client_input,
  type registered_client,
} from '../domain/registration.entity';
import type { registration_port } from '../domain/registration.port';
import { register_client } from './register_client.use_case';

type use_register_params = {
  // Puerto de registro inyectado desde composición (HTTP real o fake en tests).
  repository: registration_port;
};

// Hook de aplicación que expone `submit` a la UI sin hacer fetch en el componente.
// El estado de carga del submit lo lleva React Hook Form (`isSubmitting`) para no duplicarlo.
export function useRegister({ repository }: use_register_params) {
  // `useCallback` mantiene estable la función entre renders mientras no cambie el puerto.
  const submit = useCallback(
    async (input: register_client_input): Promise<registered_client> => {
      try {
        return await register_client(repository, input);
      } catch (error) {
        // El adaptador HTTP ya lanza registration_error; si un mock lanza otra cosa,
        // la traducimos acá para que la UI tenga un único tipo de error que manejar.
        if (error instanceof registration_error) throw error;
        throw new registration_error(
          'UNEXPECTED_ERROR',
          get_api_error_message(error),
          0,
        );
      }
    },
    [repository],
  );

  return { submit };
}
