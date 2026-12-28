import { expect, test } from '@playwright/test';

// Smoke de autenticación UI (HU021/HU022): hoy los formularios son mock en front (sin llamada al backend),
// por eso se verifica validación Zod real, navegación por links y el feedback actual del mock.
test.describe('Flujos de cuenta en front (smoke)', () => {
  test('login valida campos vacíos, formato de correo y muestra error genérico mock', async ({
    page,
  }) => {
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Iniciar sesión' }),
    ).toBeVisible();

    // Botón con rol button: se diferencia del heading h1 porque ambos dicen «Iniciar sesión».
    const submit_button = page.getByRole('button', { name: 'Iniciar sesión' });

    // Envío vacío: Zod devuelve ambos mensajes obligatorios en cliente.
    await submit_button.click();
    await expect(page.getByText('El correo es obligatorio.')).toBeVisible();
    await expect(page.getByText('La contraseña es obligatoria.')).toBeVisible();

    // Formato inválido: reemplaza el mensaje de obligatorio por el error de email.
    await page.getByLabel('Correo electrónico').fill('correo-sin-arroba');
    await submit_button.click();
    await expect(page.getByText('Correo inválido.')).toBeVisible();

    // Credenciales válidas en formato: el mock simula rechazo de servidor sin filtrar si el usuario existe.
    await page.getByLabel('Correo electrónico').fill('qa@villagranel.cr');
    // exact: true evita colisión con el botón de ojo («Mostrar contraseña»).
    await page
      .getByLabel('Contraseña', { exact: true })
      .fill('ClaveSegura123!');
    await submit_button.click();
    // Next.js inyecta además un div#__next-route-announcer__ con role="alert" para accesibilidad;
    // filtramos por texto para no chocar con strict mode entre ambos alert.
    await expect(
      page.getByRole('alert').filter({ hasText: 'No pudimos iniciar sesión' }),
    ).toContainText(
      'No pudimos iniciar sesión. Verificá tus datos e intentá de nuevo.',
    );
  });

  test('navega desde login a registro y completa recuperación de contraseña', async ({
    page,
  }) => {
    await page.goto('/login');

    // Link real a registro: comprueba enrutamiento App Router y carga del formulario completo.
    await page.getByRole('link', { name: 'Crear cuenta' }).click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Crear cuenta' }),
    ).toBeVisible();
    await expect(page.getByLabel('Nombre')).toBeVisible();

    // Vuelta a login por link propio de la página de registro.
    await page.getByRole('link', { name: 'Iniciar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // Recuperación de contraseña: cambio de estado del form al mensaje neutro role="status".
    await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Recuperar contraseña',
      }),
    ).toBeVisible();

    await page.getByLabel('Correo electrónico').fill('cliente@example.com');
    await page.getByRole('button', { name: 'Enviar instrucciones' }).click();
    await expect(page.getByRole('status')).toContainText(
      'Si el correo existe, vas a recibir instrucciones para restablecer tu contraseña.',
    );
  });
});
