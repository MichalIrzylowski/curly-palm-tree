// @vitest-environment node
import { createTranslator } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag }))

import { Services } from '@/collections/Services'
import { Team } from '@/collections/Team'
import { buildLlmsTxt, type LlmsTxtData } from '@/utilities/buildLlmsTxt'
import messages from '../../messages/pl.json'

const t = createTranslator({ locale: 'pl', messages }) as (key: string) => string

const data = {
  siteSettings: { clinicName: 'Sopocka Przychodnia' },
  contact: {
    street: 'ul. 23 Marca 32E',
    postalCode: '81-820',
    city: 'Sopot',
    phones: [{ number: '111' }, { number: '222', label: 'Rejestracja' }],
  },
  openingHours: {
    hours: [
      { day: 'monday', openTime: '09:00', closeTime: '19:00' },
      { day: 'saturday', openTime: '10:00', closeTime: '14:00', note: 'Tylko\n zapisy' },
      { day: 'sunday', isClosed: true },
      { day: 'friday' },
    ],
  },
  services: [{ name: 'Profilaktyka', services: [{ name: 'Szczepienia' }, { name: 'Odrobaczanie' }] }],
  team: [
    { name: 'Anna', role: 'Lekarz', specialisations: [{ tag: 'USG' }], bio: 'secret bio' },
    { name: 'Jan', role: 'Technik', specialisations: null },
  ],
  pages: [
    { slug: { pl: 'home', en: 'home' }, title: { pl: 'Start', en: 'Home' }, meta: { description: { pl: 'Opis\nkliniki' } } },
    { slug: { pl: 'kontakt' }, title: { pl: 'Kontakt' } },
  ],
} as unknown as LlmsTxtData

const build = (overrides: Partial<LlmsTxtData> = {}) =>
  buildLlmsTxt({ ...data, ...overrides }, { siteUrl: 'https://example.com', t })

describe('buildLlmsTxt', () => {
  it('renders the clinic facts and page links', () => {
    expect(build()).toBe(`# Sopocka Przychodnia

> Opis kliniki

**Kontakt**

- Adres: ul. 23 Marca 32E, 81-820 Sopot
- Telefon: 111
- Telefon: 222 (Rejestracja)

**Godziny otwarcia**

- Poniedziałek: 09:00–19:00
- Sobota: 10:00–14:00 (Tylko zapisy)
- Niedziela: Nieczynne

**Usługi**

- Profilaktyka: Szczepienia, Odrobaczanie

**Zespół**

- Anna: Lekarz (USG)
- Jan: Technik

## Strony

- [Start](https://example.com/pl): Opis kliniki
- [Kontakt](https://example.com/pl/kontakt)

## Strony w języku angielskim

- [Home](https://example.com/en)
`)
  })

  it('leaves out the summary and sections that have no content', () => {
    const text = build({
      contact: { phones: [{ number: '111' }] } as LlmsTxtData['contact'],
      pages: [],
      services: [],
      team: [],
    })

    expect(text).not.toContain('>')
    expect(text).not.toContain('Adres')
    expect(text).not.toContain('Usługi')
    expect(text).not.toContain('Zespół')
    expect(text).not.toContain('##')
  })
})

describe('collections shown in llms.txt', () => {
  beforeEach(() => vi.clearAllMocks())

  it.each([Services, Team])('expire their cache tag on save and delete: $slug', async (collection) => {
    const run = async (context: object) => {
      const args = {
        collection,
        doc: {},
        req: { context, payload: { logger: { info: vi.fn() } } },
      } as never
      await collection.hooks!.afterChange![0](args)
      await collection.hooks!.afterDelete![0](args)
    }

    await run({ disableRevalidate: true })
    expect(revalidateTag).not.toHaveBeenCalled()

    await run({})
    expect(revalidateTag.mock.calls).toEqual([
      [`collection_${collection.slug}`],
      [`collection_${collection.slug}`],
    ])
  })
})
