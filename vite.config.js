import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
import { createHash } from "crypto"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PUBLIC_PRECACHE = [
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon-32.png',
  '/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/contact-photo.jpg',
  '/portrait.webp',
]

/** Emits /sw.js with the hashed build output in its offline precache list. */
function serviceWorker() {
  return {
    name: 'card-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // Browsers that run this site use woff2, so the woff fallbacks stay out.
      const built = Object.keys(bundle)
        .filter((file) => file !== 'index.html' && !file.endsWith('.woff'))
        .map((file) => `/${file}`)
      const template = readFileSync(path.resolve(__dirname, 'src/pwa/sw.template.js'), 'utf8')
      const version = createHash('sha256').update(built.join() + template).digest('hex').slice(0, 12)
      const source = template
        .replace(/^\/\* global .*\r?\n/, '')
        .replace('__CACHE_VERSION__', version)
        .replace('__PRECACHE_URLS__', JSON.stringify(['/', ...PUBLIC_PRECACHE, ...built]))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

// The name and the card's headings use these faces; fetching them with the
// HTML stops the name from first appearing in a fallback font.
const PRELOAD_FONTS = [/instrument-serif-latin-400-normal-[^/]*\.woff2$/, /jetbrains-mono-latin-500-normal-[^/]*\.woff2$/]

/** Adds <link rel="preload"> tags for the hashed font files of the build. */
function preloadFonts() {
  return {
    name: 'card-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_, ctx) {
        if (!ctx.bundle) return []
        return Object.keys(ctx.bundle)
          .filter((file) => PRELOAD_FONTS.some((pattern) => pattern.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
            injectTo: 'head',
          }))
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorker(), preloadFonts()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base: "/",
  server: {
    host: true
  },
  build: {
    // Enable minification with terser for better compression
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,  // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'],
      },
      mangle: true,
    },
    // Chunk splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
        },
      },
    },
    // Warn if chunks are too large
    chunkSizeWarningLimit: 500,
    // Generate source maps for debugging
    sourcemap: false,
    // Target modern browsers for smaller bundle
    target: 'es2020',
  },
})
