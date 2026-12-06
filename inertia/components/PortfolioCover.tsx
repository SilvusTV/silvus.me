import { useState } from 'react'
import { responsiveImageProps } from '../lib/responsive_images'

export function PortfolioCover({ src, sizes, alt, className, priority = false }: {
  src: string
  sizes: string
  alt: string
  className: string
  priority?: boolean
}) {
  const [failedSource, setFailedSource] = useState<string>()
  if (failedSource === src) return null

  return (
    <img
      {...responsiveImageProps(src, sizes)}
      alt={alt}
      className={className}
      decoding="async"
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      ref={(image) => {
        if (image?.complete && !image.naturalWidth) setFailedSource(src)
      }}
      onError={() => setFailedSource(src)}
    />
  )
}
