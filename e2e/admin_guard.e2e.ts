import { expect, test } from '@playwright/test';

// Smoke del guard del panel admin (HU026): usa la instancia mock_session_repository que inicia
// con sesión admin activa, permitiendo probar acceso permitido + logout sin levantar backend.
test.describe('Guard del panel administrativo (smoke)', () => {
  test('muestra el panel con sesión activa mock y cierra sesión hacia login', async ({
    page,
  }) => {
    // El route group `(admin)` entre paréntesis no forma parte de la URL: src/app/(admin)/panel sirve en /panel.
    await page.goto('/panel');

    // El guard pasa por «Verificando sesión...» y resuelve en cliente; Playwright auto-espera con web-first assertions.
    await expect(
      page.getByRole('heading', { level: 1, name: 'Panel' }),
    ).toBeVisible();
    await expect(page.getByText('Sesión activa.')).toBeVisible();

    // Logout usa router.replace('/login') sobre el mismo repositorio mock compartido.
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Iniciar sesión' }),
    ).toBeVisible();
  });
});
