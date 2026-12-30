import { defineConfig } from 'astro/config';

// `site` and `base` are passed in by the deploy workflow (--site / --base),
// so the same code works on <account>.github.io/<repo>/ and on the custom domain.
export default defineConfig({
  trailingSlash: 'always',
});
