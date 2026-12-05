/**
 * Reglas de arquitectura Hexagonal + Vertical Slices (frontend).
 * Si una de estas reglas se rompe, `npm run arch:check` falla.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'domain-pure',
      comment:
        'El dominio no puede depender de React, Next.js ni librerías de UI/datos.',
      severity: 'error',
      from: { path: '^src/(features/[^/]+|shared)/domain' },
      to: {
        path: 'node_modules/(react|react-dom|next|@tanstack|@sentry|@testing-library)',
      },
    },
    {
      name: 'domain-no-outer',
      comment:
        'El dominio no importa aplicación, infraestructura ni UI (ni siquiera del propio feature).',
      severity: 'error',
      from: { path: '^src/(features/[^/]+|shared)/domain' },
      to: {
        path: '^src/(features/[^/]+|shared)/(application|infrastructure|ui)',
      },
    },
    {
      name: 'application-no-outer',
      comment:
        'La aplicación depende de puertos, nunca de infraestructura/UI concretas.',
      severity: 'error',
      from: { path: '^src/(features/[^/]+|shared)/application' },
      to: { path: '^src/(features/[^/]+|shared)/(infrastructure|ui)' },
    },
    {
      name: 'no-cross-feature-internals',
      comment:
        'Ningún feature importa dominio, aplicación profunda, infraestructura ni UI de otro feature; usá su API pública.',
      severity: 'error',
      from: { path: '^src/features/[^/]+/(domain|application)' },
      to: { path: '^src/features/[^/]+/(infrastructure|ui)' },
    },
    {
      name: 'no-circular',
      comment: 'No se permiten dependencias circulares.',
      severity: 'warn',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)(\\.next|coverage|node_modules|out)/' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
