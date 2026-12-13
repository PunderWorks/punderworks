/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      // Logic lives in plain TS modules; .astro pages are covered by `pnpm build`.
      include: ['src/lib/**/*.ts', 'scripts/**/*.ts'],
      exclude: ['**/*.test.ts', 'scripts/check-links.ts'],
      reporter: ['text', 'html', 'json-summary'],
      // Catch regressions, not targets: each file must stay above these on its
      // own, so a new, half-tested module can't hide in the overall average.
      thresholds: {
        perFile: true,
        statements: 95,
        lines: 95,
        functions: 95,
        branches: 85,
      },
    },
  },
});
