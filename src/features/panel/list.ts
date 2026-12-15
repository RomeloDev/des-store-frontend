export function parsePanelPage(value: unknown) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
})

export function formatPanelDate(value: string | null) {
  if (value === null) return { label: 'Unavailable', dateTime: undefined }

  // Laravel's query builder returns an unzoned SQL timestamp in the database's UTC timezone.
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(' ', 'T') + 'Z'
    : value
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? { label: 'Unavailable', dateTime: undefined }
    : { label: dateFormatter.format(date), dateTime: date.toISOString() }
}
