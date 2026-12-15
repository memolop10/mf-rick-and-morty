import { defineConfig } from 'vitest/config';

/**
 * Una sola instalacion de Vitest para todo el monorepo: cada paquete es un
 * `project`, asi `npm test` corre todos de una vez y el lockfile mantiene una
 * unica version de jsdom y Testing Library en vez de cuatro.
 *
 * Los tests viven junto al codigo, dentro de `src`, de modo que el `tsc` de
 * cada paquete tambien los typechequea.
 */
const browserProject = (name: string, dir: string) => ({
  test: {
    name,
    include: [`${dir}/src/**/*.test.{ts,tsx}`],
    environment: 'jsdom' as const,
    setupFiles: ['./vitest.setup.ts'],
  },
});

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'shared',
          include: ['packages/shared/src/**/*.test.ts'],
          // Logica pura de API: no necesita DOM, asi que arranca mas rapido.
          environment: 'node' as const,
        },
      },
      browserProject('mf-characters', 'apps/mf-characters'),
      browserProject('shell', 'apps/shell'),
    ],
  },
});
