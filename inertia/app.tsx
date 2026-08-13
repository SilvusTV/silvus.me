import { createInertiaApp } from '@inertiajs/react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '../resources/css/app.css'

const pages = import.meta.glob('./pages/**/*.tsx')

createInertiaApp({
  title: (title) => (title ? `${title} | SILVUS.ME` : 'SILVUS.ME'),
  resolve: (name) => {
    const resolvePage = pages[`./pages/${name}.tsx`]
    if (!resolvePage) throw new Error(`Unknown Inertia page: ${name}`)
    return resolvePage()
  },
  setup({ el, App, props }) {
    if (el.hasChildNodes()) {
      hydrateRoot(el, <App {...props} />)
      return
    }

    createRoot(el).render(<App {...props} />)
  },
})
