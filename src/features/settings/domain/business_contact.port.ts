import type { business_contact } from './business_contact.entity';

export interface business_contact_port {
  get_contact(): Promise<business_contact>;
}
