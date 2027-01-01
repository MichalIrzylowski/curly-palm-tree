import type { Contact, OpeningHour, Service, SiteSetting, Team } from '@/payload-types'
import type { Locale } from '@/i18n/locales'
import type { IndexablePage } from '@/loaders/getIndexablePages'

export type LlmsTxtData = {
  contact: Contact
  openingHours: OpeningHour
  pages: IndexablePage[]
  services: Service[]
  siteSettings: SiteSetting
  team: Team[]
}

type Translate = (key: string) => string

/** Collapses CMS text to a single line so it cannot break the Markdown structure. */
const inline = (text?: string | null) => (text ?? '').replace(/\s+/g, ' ').trim()

const section = (heading: string, items: string[]) =>
  items.length > 0 ? [`${heading}\n\n${items.map((item) => `- ${item}`).join('\n')}`] : []

const withNote = (text: string, note: string) => (note ? `${text} (${note})` : text)

/**
 * Renders the clinic summary served at `/llms.txt`, following https://llmstxt.org:
 * an H1, a blockquote summary, details without headings, then H2 lists of links.
 */
export function buildLlmsTxt(
  { contact, openingHours, pages, services, siteSettings, team }: LlmsTxtData,
  { siteUrl, t }: { siteUrl: string; t: Translate },
): string {
  const pageLinks = (locale: Locale) =>
    pages.flatMap(({ slug, title, meta }) => {
      const pageSlug = slug?.[locale]
      if (!pageSlug) return []

      const url = `${siteUrl}/${locale}${pageSlug === 'home' ? '' : `/${pageSlug}`}`
      const label = inline(title?.[locale] || pageSlug).replace(/[[\]]/g, '\\$&')
      const description = inline(meta?.description?.[locale])

      return [`[${label}](${url})${description ? `: ${description}` : ''}`]
    })

  const summary = inline(pages.find(({ slug }) => slug?.pl === 'home')?.meta?.description?.pl)

  const town = inline(`${contact.postalCode ?? ''} ${contact.city ?? ''}`)
  const address = [inline(contact.street), town].filter(Boolean).join(', ')

  const contactItems = [
    ...(address ? [`${t('Map.address')}: ${address}`] : []),
    ...(contact.phones ?? []).map(
      ({ label, number }) => `${t('Map.phone')}: ${withNote(inline(number), inline(label))}`,
    ),
    ...(contact.email ? [`${t('Map.email')}: ${contact.email}`] : []),
  ]

  const hoursItems = (openingHours.hours ?? []).flatMap((entry) => {
    const hasTimes = entry.openTime && entry.closeTime
    if (!entry.isClosed && !hasTimes) return []

    const hours = entry.isClosed
      ? t('OpeningHours.closed')
      : `${entry.openTime}–${entry.closeTime}`

    return [`${t(`OpeningHours.days.${entry.day}`)}: ${withNote(hours, inline(entry.note))}`]
  })

  const serviceItems = services.map(({ name, services: items }) => {
    const names = (items ?? []).map((item) => inline(item.name)).filter(Boolean)
    return names.length > 0 ? `${inline(name)}: ${names.join(', ')}` : inline(name)
  })

  const teamItems = team.map(({ name, role, specialisations }) =>
    withNote(
      `${inline(name)}: ${inline(role)}`,
      (specialisations ?? []).map(({ tag }) => inline(tag)).join(', '),
    ),
  )

  const blocks = [
    `# ${inline(siteSettings.clinicName)}`,
    ...(summary ? [`> ${summary}`] : []),
    ...section(`**${t('LlmsTxt.contact')}**`, contactItems),
    ...section(`**${t('OpeningHours.heading')}**`, hoursItems),
    ...section(`**${t('LlmsTxt.services')}**`, serviceItems),
    ...section(`**${t('LlmsTxt.team')}**`, teamItems),
    ...section(`## ${t('LlmsTxt.pages')}`, pageLinks('pl')),
    ...section(`## ${t('LlmsTxt.englishPages')}`, pageLinks('en')),
  ]

  return `${blocks.join('\n\n')}\n`
}
