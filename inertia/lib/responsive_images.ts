export const RESPONSIVE_WIDTHS = [320, 640, 960, 1280, 1600, 1920] as const
export const DEFAULT_IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1200px'

/** Builds browser attributes from an optimized URL such as `1920w-photo.webp`. */
export function responsiveImageProps(src: string, sizes = DEFAULT_IMAGE_SIZES) {
  const parsed = parseResponsiveImageUrl(src)
  if (!parsed) return { src }
  const widths = [...new Set([
    ...RESPONSIVE_WIDTHS.filter((width) => width < parsed.maxWidth),
    parsed.maxWidth,
  ])]
  return {
    src,
    srcSet: widths.map((width) => `${parsed.prefix}${width}w-${parsed.name}.webp${parsed.suffix} ${width}w`).join(', '),
    sizes,
    width: parsed.maxWidth,
  }
}

function parseResponsiveImageUrl(url: string) {
  const match = url.match(/^(.*\/)(\d+)w-([^/?#]+)\.webp([?#].*)?$/i)
  if (!match) return null
  return {
    prefix: match[1],
    maxWidth: Number(match[2]),
    name: match[3],
    suffix: match[4] || '',
  }
}
