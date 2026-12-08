import type { HttpContext } from '@adonisjs/core/http'
import { readFile } from 'node:fs/promises'
import {
  buildStorageKey, deleteS3ImageFamily, getS3Object, isOptimizableImageKey, listS3Nodes,
  uploadResponsiveImage, uploadToS3,
} from '#services/s3_service'

export default class AdminS3Controller {
  async index({ request, response, logger }: HttpContext) {
    const prefix = String(request.qs().prefix || '')

    try {
      const nodes = await listS3Nodes(prefix)
      return response.ok(nodes)
    } catch (error) {
      logger.error({ err: error }, 'Could not list S3 objects')
      return response.internalServerError({ message: 'Impossible de charger les objets S3.' })
    }
  }

  async upload({ request, response, logger }: HttpContext) {
    const file = request.file('file', {
      size: '200mb',
    })

    if (!file) {
      return response.badRequest({ message: 'Aucun fichier recu.' })
    }

    if (!file.isValid) {
      return response.unprocessableEntity({
        message: file.errors[0]?.message || 'Le fichier est invalide.',
      })
    }

    if (!file.tmpPath) {
      return response.badRequest({ message: 'Upload multipart invalide.' })
    }

    const targetPrefix = request.input('prefix') ? String(request.input('prefix')) : undefined
    const fileName = request.input('fileName') ? String(request.input('fileName')) : file.clientName
    const objectKey = buildStorageKey(targetPrefix, fileName)

    try {
      const buffer = await readFile(file.tmpPath)
      const contentType = file.type && file.subtype ? `${file.type}/${file.subtype}` : undefined
      const optimizeImage = request.input('optimizeImage', 'true') !== 'false'
      const uploaded = optimizeImage && isOptimizableImageKey(objectKey)
        ? await uploadResponsiveImage(objectKey, buffer)
        : await uploadToS3(objectKey, buffer, contentType)

      return response.created({
        data: {
          ...uploaded,
          ...('size' in uploaded ? {} : { size: file.size }),
        },
      })
    } catch (error) {
      logger.error({ err: error }, 'Could not upload file to S3')
      return response.internalServerError({ message: 'Upload vers S3 impossible.' })
    }
  }

  async optimize({ request, response, logger }: HttpContext) {
    const key = request.input('key')
    if (typeof key !== 'string' || !isOptimizableImageKey(key)) {
      return response.badRequest({ message: 'Choisis une image raster source non optimisee.' })
    }

    try {
      const buffer = await getS3Object(key)
      const optimized = await uploadResponsiveImage(key, buffer)
      return response.ok({ data: optimized })
    } catch (error) {
      logger.error({ err: error }, 'Could not optimize S3 image')
      return response.internalServerError({ message: 'Optimisation de l image impossible.' })
    }
  }

  async destroy({ request, response, logger }: HttpContext) {
    const key = request.input('key')
    if (typeof key !== 'string' || key.trim().length === 0) {
      return response.badRequest({ message: 'La cle S3 est obligatoire.' })
    }

    try {
      await deleteS3ImageFamily(key)
      return response.ok({ deleted: true })
    } catch (error) {
      logger.error({ err: error }, 'Could not delete S3 object')
      return response.internalServerError({ message: 'Suppression S3 impossible.' })
    }
  }
}
