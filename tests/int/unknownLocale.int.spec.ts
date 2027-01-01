// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

const { getPageBySlug } = vi.hoisted(() => ({ getPageBySlug: vi.fn() }))

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }))
vi.mock('@/loaders/getPageBySlug', () => ({ getPageBySlug }))
vi.mock('@/blocks/RenderBlocks', () => ({ RenderBlocks: () => null }))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
vi.mock('@/components/CampaignModal', () => ({ CampaignModal: () => null }))
vi.mock('@/components/LivePreviewListener', () => ({ LivePreviewListener: () => null }))

import Page, { generateMetadata } from '@/app/(frontend)/[locale]/[slug]/page'

describe('a file-like URL that reaches the page as a locale', () => {
  it.each([
    ['page', Page],
    ['metadata', generateMetadata],
  ])('%s responds with 404 before querying the database', async (_name, render) => {
    const params = Promise.resolve({ locale: 'foo.png' as never })

    await expect(render({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    expect(getPageBySlug).not.toHaveBeenCalled()
  })
})
