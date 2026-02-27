import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'server',   // SSR mode — tidak perlu getStaticPaths()
  site: 'https://animeku.my.id',
});
