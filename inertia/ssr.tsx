import { createInertiaApp } from '@inertiajs/react'
import { renderToString } from 'react-dom/server'
import '../resources/css/app.css'

const pages = import.meta.glob('./pages/**/*.tsx', { eager: true })

export default function render(page: Parameters<typeof createInertiaApp>[0]['page']) {
  return createInertiaApp({
    page,
    render: renderToString,
    title: (title) => (title ? `${title} | SILVUS.ME` : 'SILVUS.ME'),
    resolve: (name) => {
      const resolved = pages[`./pages/${name}.tsx`]
      if (!resolved) throw new Error(`Unknown Inertia page: ${name}`)
      return resolved
    },
    setup: ({ App, props }) => <App {...props} />,
  })
}
