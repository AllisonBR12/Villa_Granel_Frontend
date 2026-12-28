import { defineConfig, devices } from '@playwright/test';

const base_url = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3001';

// Reportes en CI: `github` anota el resumen en Actions, `html` queda para artifact descargable
// y `junit` permite consumir resultados XML por herramientas externas (junto a la cobertura back).
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI
    ? [
        ['github'],
        ['html'],
        ['junit', { outputFile: 'playwright-report/junit.xml' }],
      ]
    : [['html']],
  use: {
    baseURL: base_url,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // En CI sirve sobre `npm run build` previo (`npm run start`): evita compilación on-demand de `next dev`
    // que encarece y puede dar tiempos variables en la primera visita a cada ruta.
    command: process.env.CI ? 'npm run start' : 'npm run dev',
    url: base_url,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
