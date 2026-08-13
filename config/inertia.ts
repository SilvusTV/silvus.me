import { defineConfig } from '@adonisjs/inertia'
import { fileURLToPath } from 'node:url'

const inertiaConfig = defineConfig({
  rootView: 'inertia_layout',
  ssr: {
    enabled: true,
    entrypoint: 'inertia/ssr.tsx',
    bundle: fileURLToPath(new URL('../ssr/ssr.js', import.meta.url)),
  },
})

export default inertiaConfig
