import { createInertiaApp } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import '../resources/css/app.css'

const pages = import.meta.glob('./pages/**/*.tsx')

createInertiaApp({
  title: (title) => (title ? `SILVUS.ME | ${title}` : 'SILVUS.ME'),
  resolve: (name) => {
    const resolvePage = pages[`./pages/${name}.tsx`]
    if (!resolvePage) throw new Error(`Unknown Inertia page: ${name}`)
    return resolvePage()
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
})
