const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function formatPortfolioPeriod(startDate?: string | null, endDate?: string | null): string {
  const start = formatMonth(startDate)
  const end = formatMonth(endDate)
  return start && end && start !== end ? `${start} – ${end}` : start || end
}

function formatMonth(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : monthFormat.format(date)
}
