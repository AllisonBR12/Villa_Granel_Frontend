import type { business_contact } from '../domain/business_contact.entity';
import type { business_contact_port } from '../domain/business_contact.port';

type public_business_settings_response = {
  business_name: string;
  slogan: string | null;
  phone: string | null;
  whatsapp_phone: string;
  contact_email: string | null;
  address: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  business_hours: {
    day_of_week: number;
    is_open: boolean;
    opens_at: string | null;
    closes_at: string | null;
  }[];
};

const DEFAULT_BUSINESS_CONTACT: business_contact = {
  business_name: 'Villa Granel',
  slogan: 'Despensa y vida sana',
  whatsapp_phone: '50670000000',
  instagram_url: 'https://www.instagram.com/villagranel',
  facebook_url: 'https://www.facebook.com/villagranel',
  contact_email: 'hola@villagranel.cr',
  address: 'Costa Rica',
  schedule_label: 'Lunes a sábado',
};

const DAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

function format_time(value: string): string {
  const [hour_text, minute_text] = value.split(':');
  const hour = Number(hour_text);
  const minute = Number(minute_text);
  const period = hour >= 12 ? 'p. m.' : 'a. m.';
  const hour_12 = hour % 12 === 0 ? 12 : hour % 12;
  const minute_padded = String(minute).padStart(2, '0');
  return `${hour_12}:${minute_padded} ${period}`;
}

function build_schedule_label(
  business_hours: public_business_settings_response['business_hours'],
): string {
  const open_days = business_hours.filter((day) => day.is_open);
  if (open_days.length === 0) {
    return DEFAULT_BUSINESS_CONTACT.schedule_label;
  }

  const first_open_day = open_days[0];
  const last_open_day = open_days[open_days.length - 1];
  const same_hours = open_days.every(
    (day) =>
      day.opens_at === first_open_day.opens_at &&
      day.closes_at === first_open_day.closes_at,
  );

  const day_range =
    open_days.length === 1
      ? DAY_NAMES[first_open_day.day_of_week]
      : `${DAY_NAMES[first_open_day.day_of_week]} a ${DAY_NAMES[last_open_day.day_of_week].toLowerCase()}`;

  if (same_hours && first_open_day.opens_at && first_open_day.closes_at) {
    return `${day_range}: ${format_time(first_open_day.opens_at)} - ${format_time(first_open_day.closes_at)}`;
  }

  return day_range;
}

function map_public_settings_to_contact(
  settings: public_business_settings_response,
): business_contact {
  return {
    business_name: settings.business_name,
    slogan: settings.slogan ?? DEFAULT_BUSINESS_CONTACT.slogan,
    whatsapp_phone:
      settings.whatsapp_phone ?? DEFAULT_BUSINESS_CONTACT.whatsapp_phone,
    instagram_url:
      settings.instagram_url ?? DEFAULT_BUSINESS_CONTACT.instagram_url,
    facebook_url:
      settings.facebook_url ?? DEFAULT_BUSINESS_CONTACT.facebook_url,
    contact_email:
      settings.contact_email ?? DEFAULT_BUSINESS_CONTACT.contact_email,
    address: settings.address ?? DEFAULT_BUSINESS_CONTACT.address,
    schedule_label: build_schedule_label(settings.business_hours),
  };
}

export class default_business_contact_repository implements business_contact_port {
  async get_contact(): Promise<business_contact> {
    const api_url = process.env.NEXT_PUBLIC_API_URL;
    if (!api_url) {
      return DEFAULT_BUSINESS_CONTACT;
    }

    try {
      const response = await fetch(`${api_url}/api/v1/public/settings`, {
        next: { revalidate: 60 },
      });

      if (!response.ok) {
        return DEFAULT_BUSINESS_CONTACT;
      }

      const settings =
        (await response.json()) as public_business_settings_response;
      return map_public_settings_to_contact(settings);
    } catch {
      return DEFAULT_BUSINESS_CONTACT;
    }
  }
}
