import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import vue from '@astrojs/vue'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://www.pubid.com',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    // Starlight provides the Pagefind search index build (dist/pagefind)
    // and the 404 page; the site's pages are custom Astro routes.

    starlight({
      title: 'PubID',
      logo: { src: './public/pubid-logo.svg', replacesTitle: true },
      social: [
        { label: 'GitHub', href: 'https://github.com/pubid/pubid.github.io', icon: 'github' },
      ],
      customCss: ['./src/styles/global.css'],
    }),
    vue(),
    mdx(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
})
