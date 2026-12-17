import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'browser',
          environment: 'happy-dom',
          include: ['src/{lib,scripts}/**/*.test.js'],
        },
      },
      {
        extends: true,
        test: {
          name: 'components',
          environment: 'node',
          include: ['src/{components,test}/**/*.test.js', 'scripts/**/*.test.mjs'],
        },
      },
    ],
  },
});
