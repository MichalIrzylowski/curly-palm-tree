import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/locales'

type Localized = Partial<Record<Locale, string | null>> | null

export type IndexablePage = {
  slug?: Localized
  title?: Localized
  meta?: { description?: Localized }
  updatedAt?: string
}

/**
 * Published pages that search engines and AI assistants may list, i.e. not
 * marked `noIndex`. Localized fields are keyed by locale and have no fallback,
 * so a missing slug means the page does not exist in that locale.
 */
export async function getIndexablePages(): Promise<IndexablePage[]> {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 1000,
    locale: 'all',
    pagination: false,
    where: {
      _status: {
        equals: 'published',
      },
      'meta.noIndex': {
        not_equals: true,
      },
    },
    select: {
      slug: true,
      title: true,
      meta: { description: true },
      updatedAt: true,
    },
  })

  // Payload types localized fields as single values even for `locale: 'all'`.
  return docs as unknown as IndexablePage[]
}
