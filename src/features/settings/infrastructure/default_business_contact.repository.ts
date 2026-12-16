import type { business_contact } from '../domain/business_contact.entity';
import type { business_contact_port } from '../domain/business_contact.port';

export const DEFAULT_BUSINESS_CONTACT: business_contact = {
  business_name: 'Villa Granel',
  slogan: 'Despensa y vida sana',
  whatsapp_phone: '50670000000',
  instagram_url: 'https://www.instagram.com/villagranel',
  facebook_url: 'https://www.facebook.com/villagranel',
  contact_email: 'hola@villagranel.cr',
  address: 'Costa Rica',
  schedule_label: 'Lunes a sábado',
};

export class default_business_contact_repository implements business_contact_port {
  get_contact(): business_contact {
    return DEFAULT_BUSINESS_CONTACT;
  }
}
