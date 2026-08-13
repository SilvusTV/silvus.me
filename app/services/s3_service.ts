import env from '#start/env'
import { Client } from 'minio'
import sharp from 'sharp'

type MinioObject =
  | {
      etag: string
      lastModified: Date
      name: string
      size: number
      prefix?: never
    }
  | {
      prefix: string
      etag?: never
      lastModified?: never
      name?: never
      size: 0
    }

export type S3File = {
  key: string
  size: number
  etag: string
  lastModified: string | null
  url: string
}

export type ResponsiveImageVariant = {
  key: string
  url: string
  width: number
  height: number
  size: number
}

export type ResponsiveImageUpload = {
  key: string
  url: string
  width: number
  height: number
  size: number
  format: 'webp'
  variants: ResponsiveImageVariant[]
  srcset: string
  sizes: string
}

export const RESPONSIVE_IMAGE_WIDTHS = [320, 640, 960, 1280, 1600, 1920] as const
export const DEFAULT_RESPONSIVE_IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1200px'
const RESPONSIVE_IMAGE_PATTERN = /(?:^|\/)(\d+)w-([^/]+)\.webp$/i
const RASTER_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'tif', 'tiff'])

type S3Folder = {
  key: string
  name: string
}

const client = new Client({
  endPoint: env.get('S3_ENDPOINT'),
  port: env.get('S3_PORT'),
  useSSL: env.get('S3_USE_SSL'),
  accessKey: env.get('S3_ACCESS_KEY'),
  secretKey: env.get('S3_SECRET_KEY'),
  region: env.get('S3_REGION'),
})

let ensureBucketPromise: Promise<void> | null = null

export async function listS3Nodes(prefix = ''): Promise<{
  prefix: string
  folders: S3Folder[]
  files: S3File[]
}> {
  await ensureBucket()

  const normalizedPrefix = normalizePrefix(prefix)

  return new Promise((resolve, reject) => {
    const folders: S3Folder[] = []
    const files: S3File[] = []
    const stream = client.listObjectsV2(env.get('S3_BUCKET'), normalizedPrefix, false)

    stream.on('data', (item: MinioObject) => {
      if ('prefix' in item && item.prefix) {
        const key = normalizePrefix(item.prefix)
        folders.push({
          key,
          name: getFolderName(key),
        })
        return
      }

      if (!item.name || item.name.endsWith('/.keep')) {
        return
      }

      files.push({
        key: item.name,
        size: item.size || 0,
        etag: item.etag || '',
        lastModified: item.lastModified ? item.lastModified.toISOString() : null,
        url: buildObjectUrl(item.name),
      })
    })
    stream.on('error', reject)
    stream.on('end', () => {
      const uniqueFolders = dedupeFolders(folders).sort((left, right) => left.name.localeCompare(right.name))
      const sortedFiles = files.sort(
          (left, right) =>
            new Date(right.lastModified || 0).getTime() - new Date(left.lastModified || 0).getTime()
      )

      resolve({
        prefix: normalizedPrefix,
        folders: uniqueFolders,
        files: sortedFiles,
      })
    })
  })
}

export async function uploadToS3(
  objectKey: string,
  buffer: Buffer,
  contentType?: string,
  cacheControl?: string
) {
  await ensureBucket()

  const key = sanitizeObjectKey(objectKey)
  await client.putObject(
    env.get('S3_BUCKET'),
    key,
    buffer,
    buffer.length,
    {
      'Content-Type': contentType || 'application/octet-stream',
      ...(cacheControl ? { 'Cache-Control': cacheControl } : {}),
    }
  )

  return {
    key,
    url: buildObjectUrl(key),
  }
}

/** Converts a raster image to WebP and stores width-prefixed responsive variants. */
export async function uploadResponsiveImage(objectKey: string, buffer: Buffer): Promise<ResponsiveImageUpload> {
  await ensureBucket()
  const cleanKey = sanitizeObjectKey(objectKey)
  const metadata = await sharp(buffer, { failOn: 'error' }).rotate().metadata()
  if (!metadata.width || !metadata.height) {
    throw new Error('Dimensions de l image introuvables')
  }

  const widths = [...new Set([
    ...RESPONSIVE_IMAGE_WIDTHS.filter((width) => width < metadata.width!),
    Math.min(metadata.width, RESPONSIVE_IMAGE_WIDTHS.at(-1)!),
  ])].sort((left, right) => left - right)
  const variants: ResponsiveImageVariant[] = []

  for (const width of widths) {
    const output = await sharp(buffer, { failOn: 'error' })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5, smartSubsample: true })
      .toBuffer({ resolveWithObject: true })
    const key = buildResponsiveImageKey(cleanKey, output.info.width)
    await uploadToS3(key, output.data, 'image/webp', 'public, max-age=31536000, immutable')
    variants.push({
      key,
      url: buildObjectUrl(key),
      width: output.info.width,
      height: output.info.height,
      size: output.info.size,
    })
  }

  const main = variants.at(-1)
  if (!main) throw new Error('Aucune variante image generee')
  return {
    ...main,
    format: 'webp',
    variants,
    srcset: variants.map((variant) => `${variant.url} ${variant.width}w`).join(', '),
    sizes: DEFAULT_RESPONSIVE_IMAGE_SIZES,
  }
}

export function isOptimizableImageKey(key: string): boolean {
  const extension = sanitizeObjectKey(key).split('.').pop()?.toLowerCase() || ''
  return RASTER_IMAGE_EXTENSIONS.has(extension) && !isResponsiveImageKey(key)
}

export function isResponsiveImageKey(key: string): boolean {
  return RESPONSIVE_IMAGE_PATTERN.test(sanitizeObjectKey(key))
}

export function buildResponsiveImageKey(sourceKey: string, width: number): string {
  const clean = sanitizeObjectKey(sourceKey)
  const slash = clean.lastIndexOf('/')
  const directory = slash >= 0 ? clean.slice(0, slash + 1) : ''
  const fileName = slash >= 0 ? clean.slice(slash + 1) : clean
  const stem = fileName.replace(/\.[^.]+$/, '').replace(/^\d+w-/i, '')
  return `${directory}${width}w-${stem}.webp`
}

export async function getS3Object(objectKey: string): Promise<Buffer> {
  await ensureBucket()
  const stream = await client.getObject(env.get('S3_BUCKET'), sanitizeObjectKey(objectKey))
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  return Buffer.concat(chunks)
}

export async function listS3FilesRecursive(prefix = ''): Promise<S3File[]> {
  await ensureBucket()
  const normalizedPrefix = sanitizeObjectKey(prefix)
  return new Promise((resolve, reject) => {
    const files: S3File[] = []
    const stream = client.listObjectsV2(env.get('S3_BUCKET'), normalizedPrefix, true)
    stream.on('data', (item: MinioObject) => {
      if (!('name' in item) || !item.name || item.name.endsWith('/.keep')) return
      files.push({
        key: item.name,
        size: item.size || 0,
        etag: item.etag || '',
        lastModified: item.lastModified ? item.lastModified.toISOString() : null,
        url: buildObjectUrl(item.name),
      })
    })
    stream.on('error', reject)
    stream.on('end', () => resolve(files))
  })
}

export async function deleteFromS3(objectKey: string) {
  await ensureBucket()
  await client.removeObject(env.get('S3_BUCKET'), sanitizeObjectKey(objectKey))
}

/** Deletes every width variant when the supplied key belongs to a responsive image family. */
export async function deleteS3ImageFamily(objectKey: string) {
  const cleanKey = sanitizeObjectKey(objectKey)
  const match = cleanKey.match(/^(.*\/)?\d+w-([^/]+)\.webp$/i)
  if (!match) {
    await deleteFromS3(cleanKey)
    return
  }

  const directory = match[1] || ''
  const escapedStem = escapeRegExp(match[2])
  const familyPattern = new RegExp(`^${escapeRegExp(directory)}\\d+w-${escapedStem}\\.webp$`, 'i')
  const family = (await listS3FilesRecursive(directory)).filter((file) => familyPattern.test(file.key))
  await Promise.all(family.map((file) => deleteFromS3(file.key)))
}

export function extractS3ObjectKeyFromUrl(url: string): string | null {
  const value = url.trim()
  if (!value) {
    return null
  }

  try {
    const objectUrl = new URL(value)
    const publicBase = new URL(env.get('S3_PUBLIC_URL'))
    const bucketPrefix = `/${env.get('S3_BUCKET')}/`

    if (objectUrl.origin !== publicBase.origin) {
      return null
    }

    if (!objectUrl.pathname.startsWith(bucketPrefix)) {
      return null
    }

    const encodedKey = objectUrl.pathname.slice(bucketPrefix.length)
    if (!encodedKey) {
      return null
    }

    return sanitizeObjectKey(decodePath(encodedKey))
  } catch {
    return null
  }
}

export function buildStorageKey(prefix: string | undefined, fileName: string): string {
  const cleanPrefix = sanitizeObjectKey(prefix || '').replace(/\/+$/, '')
  const cleanName = sanitizeObjectKey(fileName)
  return cleanPrefix ? `${cleanPrefix}/${cleanName}` : cleanName
}

function buildObjectUrl(key: string): string {
  const base = env.get('S3_PUBLIC_URL').replace(/\/+$/, '')
  return `${base}/${env.get('S3_BUCKET')}/${encodePath(key)}`
}

function ensureBucket() {
  if (!ensureBucketPromise) {
    ensureBucketPromise = (async () => {
      const bucket = env.get('S3_BUCKET')
      const exists = await client.bucketExists(bucket)
      if (!exists) {
        await client.makeBucket(bucket, env.get('S3_REGION'))
      }

      await ensureDefaultPrefixes(bucket)
    })()
  }

  return ensureBucketPromise
}

async function ensureDefaultPrefixes(bucket: string) {
  const placeholder = Buffer.alloc(0)
  await client.putObject(bucket, 'static/.keep', placeholder, placeholder.length, {
    'Content-Type': 'application/octet-stream',
  })
}

function sanitizeObjectKey(key: string): string {
  return key
    .replace(/\\/g, '/')
    .trim()
    .replace(/^\/+/, '')
    .replace(/\.\./g, '')
}

function normalizePrefix(prefix: string): string {
  const normalized = sanitizeObjectKey(prefix)
  if (!normalized) {
    return ''
  }

  return normalized.endsWith('/') ? normalized : `${normalized}/`
}

function getFolderName(folderKey: string): string {
  const clean = folderKey.replace(/\/+$/, '')
  const parts = clean.split('/')
  return parts[parts.length - 1] || clean
}

function dedupeFolders(folders: S3Folder[]): S3Folder[] {
  const map = new Map<string, S3Folder>()

  for (const folder of folders) {
    map.set(folder.key, folder)
  }

  return [...map.values()]
}

function encodePath(value: string): string {
  return value
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

function decodePath(value: string): string {
  return value
    .split('/')
    .map((segment) => {
      try {
        return decodeURIComponent(segment)
      } catch {
        return segment
      }
    })
    .join('/')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
