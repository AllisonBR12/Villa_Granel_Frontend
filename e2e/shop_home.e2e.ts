import { expect, test } from '@playwright/test';

// Viewport de teléfono estándar para validar el menú hamburguesa (corte md:hidden del header).
const MOBILE_VIEWPORT = { width: 390, height: 844 };

// Smoke de portada pública (HU042 + tienda): no requiere backend porque el contacto tiene fallback local
// cuando NEXT_PUBLIC_API_URL no está definida (default_business_contact.repository.ts).
test.describe('Portada y navegación pública (smoke)', () => {
  test('muestra hero, navegación principal, datos de contacto y WhatsApp', async ({
    page,
  }) => {
    await page.goto('/');

    // Héroe principal e imagen above-the-fold: validan render SSR de la página de tienda.
    await expect(
      page.getByRole('heading', { level: 1, name: 'Villa Granel' }),
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: 'Productos a granel de Villa Granel' }),
    ).toBeVisible();

    // Nav desktop (`md:flex` >= 768px) acotada por aria-label; debajo de md rige el botón del menú móvil (`md:hidden`).
    const desktop_nav = page.getByRole('navigation', {
      name: 'Navegación principal',
    });
    if ((page.viewportSize()?.width ?? 1280) < 768) {
      await expect(desktop_nav).toBeHidden();
      await expect(
        page.getByRole('button', { name: 'Abrir menú' }),
      ).toBeVisible();
    } else {
      await expect(
        desktop_nav.getByRole('link', { name: 'Inicio' }),
      ).toBeVisible();
    }

    // Variedad de productos en portada (HU043): usa repositorio mock en memoria; se verifica sección y
    // al menos una tarjeta sin clickearla (el detalle de producto es HU045 y todavía responde 404).
    const catalog_section = page.locator(
      'section[aria-labelledby="home-catalog-title"]',
    );
    await expect(
      catalog_section.getByRole('heading', {
        name: 'Conocé la variedad de la tienda',
      }),
    ).toBeVisible();
    const product_cards = catalog_section.locator('article');
    expect(await product_cards.count()).toBeGreaterThan(0);
    await expect(product_cards.first()).toBeVisible();

    // Footer de contacto: se valida prefijo mailto: y wa.me para no acoplar el test a teléfono/email fijos.
    await expect(
      page.locator('footer a[href^="mailto:"]').first(),
    ).toBeVisible();
    await expect(
      page.getByRole('link', {
        name: 'Chatear por WhatsApp con Villa Granel',
      }),
    ).toHaveAttribute('href', /^https:\/\/wa\.me\//);
  });

  test('abre y cierra el menú móvil desde el botón accesible', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page.goto('/');

    // El estado real de apertura se expresa en aria-expanded (más estable que medir transición CSS max-h).
    const menu_button = page.getByRole('button', { name: 'Abrir menú' });
    await expect(menu_button).toHaveAttribute('aria-expanded', 'false');
    await menu_button.click();

    await expect(
      page.getByRole('button', { name: 'Cerrar menú' }),
    ).toHaveAttribute('aria-expanded', 'true');
    const mobile_nav = page.getByRole('navigation', {
      name: 'Navegación móvil',
    });
    await expect(
      mobile_nav.getByRole('link', { name: 'Inicio' }),
    ).toBeVisible();

    // Elegir un ítem del menú móvil debe cerrar el desplegable (set_is_menu_open(false) en SiteHeader).
    await mobile_nav.getByRole('link', { name: 'Inicio' }).click();
    await expect(
      page.getByRole('button', { name: 'Abrir menú' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });
});
