import type { Page, Post } from '@/payload-types'

export type LinkTarget = {
  type?: 'custom' | 'reference' | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
  url?: string | null
}

/**
 * Resolves a CMS link field to an href without a locale prefix; the
 * locale-aware `Link` adds it. References use the target's localized slug, so
 * never hardcode a page path instead. The home page lives at the locale root,
 * not at its `home` slug. Returns a nullish value when the link
 * has no target.
 */
export function resolveLinkHref({ type, reference, url }: LinkTarget): string | null | undefined {
  if (type === 'reference' && typeof reference?.value === 'object' && reference.value.slug) {
    if (reference.relationTo === 'pages' && reference.value.slug === 'home') return '/'

    const prefix = reference.relationTo !== 'pages' ? `/${reference.relationTo}` : ''
    return `${prefix}/${reference.value.slug}`
  }
  return url
}
