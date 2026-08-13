import { BaseCommand, flags } from '@adonisjs/core/ace'
import {
  deleteFromS3, getS3Object, isOptimizableImageKey, listS3FilesRecursive, uploadResponsiveImage,
} from '#services/s3_service'

export default class OptimizeS3Images extends BaseCommand {
  static commandName = 'images:optimize-s3'
  static description = 'Convertit les images S3 existantes en variantes WebP responsives'
  static options = { startApp: true }

  @flags.string({ description: 'Limite le traitement a ce prefixe S3' })
  declare prefix?: string

  @flags.boolean({ description: 'Liste les actions sans ecrire dans S3' })
  declare dryRun: boolean

  @flags.boolean({ description: 'Supprime la source apres une conversion reussie' })
  declare deleteOriginals: boolean

  async run() {
    const files = await listS3FilesRecursive(this.prefix || '')
    const candidates = files.filter((file) => isOptimizableImageKey(file.key))
    if (candidates.length === 0) {
      this.logger.info('Aucune image source a optimiser.')
      return
    }

    let optimized = 0
    let failed = 0
    for (const [index, file] of candidates.entries()) {
      this.logger.info(`[${index + 1}/${candidates.length}] ${file.key}`)
      if (this.dryRun) continue
      try {
        const source = await getS3Object(file.key)
        const result = await uploadResponsiveImage(file.key, source)
        if (this.deleteOriginals) await deleteFromS3(file.key)
        optimized += 1
        this.logger.success(`${result.variants.length} variante(s), principale: ${result.key}`)
      } catch (error) {
        failed += 1
        this.logger.error(`${file.key}: ${error instanceof Error ? error.message : 'erreur inconnue'}`)
      }
    }

    if (this.dryRun) {
      this.logger.info(`Simulation terminee: ${candidates.length} image(s) seraient traitees.`)
    } else {
      this.logger.info(`Traitement termine: ${optimized} optimisee(s), ${failed} echec(s).`)
    }
  }
}
