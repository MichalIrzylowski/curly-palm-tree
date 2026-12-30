import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'

// Services are passed in already populated, so the block never needs the database.
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({}) }))
// next-intl/server only works inside a React Server Components request.
vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }))

import { ServicesHighlightsBlockComponent } from '@/blocks/ServicesHighlightsBlock/Component'
import type { Page, Service, ServicesHighlightsBlock } from '@/payload-types'

const service = { id: 20, name: 'Profilaktyka' } as Service

const linkToPage = (slug: string): ServicesHighlightsBlock['valLink'] => ({
  type: 'reference',
  reference: { relationTo: 'pages', value: { id: 1, slug } as Page },
})

const renderBlock = async (locale: string, valLink: ServicesHighlightsBlock['valLink']) => {
  const block = await ServicesHighlightsBlockComponent({
    blockType: 'servicesHighlightsBlock',
    services: [service],
    valLink,
  })
  render(
    <NextIntlClientProvider locale={locale} messages={{}}>
      {block}
    </NextIntlClientProvider>,
  )
}

afterEach(cleanup)

describe('services highlights cards', () => {
  it('link to the category section on the Polish services page', async () => {
    await renderBlock('pl', linkToPage('uslugi'))

    const card = screen.getByRole('link', { name: /Profilaktyka/ })
    expect(card.getAttribute('href')).toBe('/pl/uslugi#service-20')
  })

  it('link to the category section on the English services page', async () => {
    await renderBlock('en', linkToPage('services'))

    const card = screen.getByRole('link', { name: /Profilaktyka/ })
    expect(card.getAttribute('href')).toBe('/en/services#service-20')
  })

  it('are shown without a link when the block has no services page set', async () => {
    await renderBlock('pl', { type: 'reference' })

    expect(screen.getByText('Profilaktyka')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
