import { describe, expect, it } from 'vitest'
import { responsiveImageProps } from '../../inertia/lib/responsive_images'

describe('responsiveImageProps', () => {
  it('builds a srcset from a width-prefixed optimized image', () => {
    const result = responsiveImageProps('https://cdn.test/bucket/blog/1280w-regie.webp')
    expect(result.src).toBe('https://cdn.test/bucket/blog/1280w-regie.webp')
    expect(result.srcSet).toContain('/320w-regie.webp 320w')
    expect(result.srcSet).toContain('/1280w-regie.webp 1280w')
    expect(result.srcSet).not.toContain('/1600w-regie.webp')
    expect(result.width).toBe(1280)
  })

  it('leaves legacy and external URLs untouched', () => {
    expect(responsiveImageProps('https://example.test/photo.jpg')).toEqual({
      src: 'https://example.test/photo.jpg',
    })
  })
})
