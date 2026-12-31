import type {
  register_client_input,
  registered_client,
} from './registration.entity';

// Puerto de registro de clientes: contrato que `infrastructure` implementa contra la API
// y que los tests implementan con mocks en memoria, sin tocar la red.
// Ante cualquier fallo lanza `registration_error` (nunca Error genérico sin clasificar).
export type registration_port = {
  register_client(input: register_client_input): Promise<registered_client>;
};
