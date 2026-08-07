import {
  normalizeRichContent,
  plainTextFromRichContent,
  sanitizeRichHtml,
} from '#services/rich_content_service'

export type { LegacyBlogSections } from '#services/rich_content_service'

// Compatibility aliases for existing imports. Blog and portfolio now share one content pipeline.
export const normalizeBlogContent = normalizeRichContent
export const sanitizeBlogHtml = sanitizeRichHtml
export const plainTextFromBlogContent = plainTextFromRichContent
