import type { ReactNode } from 'react';
import { get_business_contact } from '@/features/settings/application/get_business_contact.use_case';
import { default_business_contact_repository } from '@/features/settings/infrastructure/default_business_contact.repository';
import { SiteHeader } from '@/shared/ui/site_header.component';
import { SiteFooter } from '@/shared/ui/site_footer.component';
import { WhatsappFab } from '@/shared/ui/whatsapp_fab.component';

export const instant = false;

export default async function ShopLayout({
  children,
}: {
  children: ReactNode;
}) {
  const contact = await get_business_contact(
    new default_business_contact_repository(),
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader contact={contact} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter contact={contact} />
      <WhatsappFab
        whatsapp_phone={contact.whatsapp_phone}
        business_name={contact.business_name}
      />
    </div>
  );
}
