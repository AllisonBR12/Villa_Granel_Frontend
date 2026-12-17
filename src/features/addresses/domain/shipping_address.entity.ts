// Dirección de envío del cliente (HU025): usada en gestión de direcciones y en pedidos.
// used_in_orders controla si se puede editar/eliminar (reglas en shipping_address.policy).
export type shipping_address = {
  // Identificador único de la dirección (generado en mock/UI hasta que lo defina el backend).
  id: string;
  // Nombre de la persona que recibe el pedido.
  recipient_name: string;
  // Teléfono de contacto para la entrega.
  phone: string;
  // Calle/señas principales de la dirección.
  street: string;
  // Detalles extra (apartamento, indicaciones); puede ser null si no aplica.
  additional_details: string | null;
  // Provincia seleccionada (ID del catálogo de locations).
  province_id: string;
  // Cantón seleccionado (ID del catálogo de locations).
  canton_id: string;
  // Distrito seleccionado (ID del catálogo de locations).
  district_id: string;
  // Marca si es la dirección predeterminada del cliente (solo una debería ser true).
  is_default: boolean;
  // Si ya fue usada en pedidos anteriores, no debe alterarse (HU025).
  used_in_orders: boolean;
};
