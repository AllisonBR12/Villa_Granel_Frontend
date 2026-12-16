import type { business_contact } from '../domain/business_contact.entity';
import type { business_contact_port } from '../domain/business_contact.port';

export function get_business_contact(
  repository: business_contact_port,
): business_contact {
  return repository.get_contact();
}
