import { beforeEach, describe, expect, it, vi } from 'vitest'

const { findGlobal, revalidateTag } = vi.hoisted(() => ({
  findGlobal: vi.fn(async (_args: { slug: string; locale?: string }) => ({})),
  revalidateTag: vi.fn(),
}))

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ findGlobal }) }))
vi.mock('next/cache', () => ({ revalidateTag }))
// next-intl/server only works inside a React Server Components request.
vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en',
  getTranslations: async () => (key: string) => key,
}))
// Pulls in Payload UI stylesheets that Node cannot load.
vi.mock('@/components/RichText', () => ({ default: () => null }))

import { HeroBlockComponent } from '@/blocks/HeroBlock/Component'
import { MapBlockComponent } from '@/blocks/MapBlock/Component'
import { QuickInfoBlockComponent } from '@/blocks/QuickInfoBlock/Component'
import { Contact } from '@/globals/Contact'
import { OpeningHours } from '@/globals/OpeningHours'

beforeEach(() => {
  vi.clearAllMocks()
  findGlobal.mockResolvedValue({ lat: 54, lng: 18 })
})

describe('blocks showing clinic info', () => {
  it.each([
    ['map', () => MapBlockComponent({})],
    ['hero', () => HeroBlockComponent({ blockType: 'heroBlock' } as never)],
    ['quick info', () => QuickInfoBlockComponent({})],
  ])('%s block reads globals in the active locale', async (_name, renderBlock) => {
    await renderBlock()

    expect(findGlobal).toHaveBeenCalled()
    for (const [args] of findGlobal.mock.calls) expect(args.locale).toBe('en')
  })
})

describe('clinic info globals', () => {
  it.each([Contact, OpeningHours])('expire their cache tag on save: $slug', async (global) => {
    const run = (context: object) =>
      global.hooks!.afterChange![0]({
        doc: {},
        global,
        req: { context, payload: { logger: { info: vi.fn() } } },
      } as never)

    await run({ disableRevalidate: true })
    expect(revalidateTag).not.toHaveBeenCalled()

    await run({})
    expect(revalidateTag).toHaveBeenCalledWith(`global_${global.slug}`)
  })
})
