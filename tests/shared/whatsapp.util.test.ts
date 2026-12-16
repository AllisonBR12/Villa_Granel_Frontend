import { describe, expect, it } from 'vitest';
import { build_whatsapp_url } from '@/shared/lib/whatsapp.util';

describe('build_whatsapp_url', () => {
  it('builds wa.me url with encoded message', () => {
    const url = build_whatsapp_url('50670000000', 'Hola Villa Granel');
    expect(url).toBe('https://wa.me/50670000000?text=Hola%20Villa%20Granel');
  });

  it('normalizes local number to Costa Rica prefix', () => {
    const url = build_whatsapp_url('7000-0000', 'Hola');
    expect(url).toContain('https://wa.me/50670000000');
  });
});
