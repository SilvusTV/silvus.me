import { BaseCommand, flags } from '@adonisjs/core/ace'
import { sql } from '#services/db_service'
import { normalizeRichContent } from '#services/rich_content_service'

type ContentRow = { id: string; content: string }

export default class MigrateRichContent extends BaseCommand {
  static commandName = 'content:migrate-rich'
  static description = 'Convertit les anciens contenus blog et portfolio vers le HTML riche partagé'
  static options = { startApp: true }

  @flags.boolean({ description: 'Affiche les changements sans modifier la base' })
  declare dryRun: boolean

  async run() {
    const blog = await sql<ContentRow>('select id::text, content from blog_posts order by id')
    const portfolio = await sql<ContentRow>(
      "select id::text, coalesce(details_html, '') as content from portfolio_entries order by id"
    )

    const blogChanges = await this.migrateRows('blog_posts', 'content', blog.rows)
    const portfolioChanges = await this.migrateRows('portfolio_entries', 'details_html', portfolio.rows)
    const mode = this.dryRun ? 'Simulation' : 'Migration'
    this.logger.success(
      `${mode} terminée : ${blogChanges} article(s), ${portfolioChanges} projet(s) à normaliser.`
    )
  }

  private async migrateRows(table: 'blog_posts' | 'portfolio_entries', column: 'content' | 'details_html', rows: ContentRow[]) {
    let changes = 0
    for (const row of rows) {
      const normalized = normalizeRichContent(row.content || '')
      if (normalized === (row.content || '')) continue
      changes += 1
      if (!this.dryRun) {
        await sql(`update ${table} set ${column} = $1, updated_at = now() where id = $2`, [normalized, row.id])
      }
    }
    return changes
  }
}
