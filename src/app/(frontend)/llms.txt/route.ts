import { unstable_cache } from 'next/cache'
import { createTranslator } from 'next-intl'

import type { Contact, OpeningHour, SiteSetting } from '@/payload-types'
import { collectionTag } from '@/hooks/revalidateCollection'
import { defaultLocale } from '@/i18n/locales'
import { getIndexablePages } from '@/loaders/getIndexablePages'
import { getServices } from '@/loaders/getServices'
import { getTeamMembers } from '@/loaders/getTeamMembers'
import { buildLlmsTxt } from '@/utilities/buildLlmsTxt'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'

import messages from '../../../../messages/pl.json'

// Rendered on first request, not at build time; the tags below keep it fresh.
export const dynamic = 'force-dynamic'

const getCollections = unstable_cache(
  async () => {
    const [pages, services, team] = await Promise.all([
      getIndexablePages(),
      getServices(defaultLocale),
      getTeamMembers(defaultLocale),
    ])

    return { pages, services, team }
  },
  ['llms-txt'],
  { tags: ['pages-sitemap', collectionTag('services'), collectionTag('team')] },
)

/** Markdown summary of the clinic for AI assistants, in the default locale. */
export async function GET() {
  const [collections, contact, openingHours, siteSettings] = await Promise.all([
    getCollections(),
    getCachedGlobal('contact', 0, defaultLocale)() as Promise<Contact>,
    getCachedGlobal('opening-hours', 0, defaultLocale)() as Promise<OpeningHour>,
    getCachedGlobal('site-settings', 0, defaultLocale)() as Promise<SiteSetting>,
  ])

  const t = createTranslator({ locale: defaultLocale, messages })

  const body = buildLlmsTxt(
    { ...collections, contact, openingHours, siteSettings },
    { siteUrl: getServerSideURL(), t: t as (key: string) => string },
  )

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
