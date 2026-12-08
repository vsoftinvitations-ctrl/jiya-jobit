import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function resolveSiteUrl(): string {
  const explicit = process.env.VITE_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  if (process.env.URL) {
    return process.env.URL.replace(/\/+$/, '')
  }
  if (process.env.CF_PAGES_URL) {
    return process.env.CF_PAGES_URL.replace(/\/+$/, '')
  }
  return ''
}

function absoluteOgUrlsPlugin(): Plugin {
  return {
    name: 'absolute-og-urls',
    transformIndexHtml(html) {
      const siteUrl = resolveSiteUrl()
      if (!siteUrl) return html

      return html
        .replace(/content="\/images\/preview\.jpeg"/g, `content="${siteUrl}/images/preview.jpeg"`)
        .replace(/href="\/images\/preview\.jpeg"/g, `href="${siteUrl}/images/preview.jpeg"`)
        .replace(/(property="og:url"|name="twitter:url") content="\/"/g, `$1 content="${siteUrl}/"`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    absoluteOgUrlsPlugin(),
  ],
})
