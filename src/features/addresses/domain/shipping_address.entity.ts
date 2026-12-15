export type shipping_address = {
  id: string;
  recipient_name: string;
  phone: string;
  street: string;
  additional_details: string | null;
  province_id: string;
  canton_id: string;
  district_id: string;
  is_default: boolean;
  used_in_orders: boolean;
};
