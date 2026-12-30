import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'

import { CMSLink } from '@/components/Link'
import type { Page, Post } from '@/payload-types'

const renderLink = (locale: string, relationTo: 'pages' | 'posts', slug: string) =>
  render(
    <NextIntlClientProvider locale={locale} messages={{}}>
      <CMSLink
        type="reference"
        label="Link"
        reference={{ relationTo, value: { id: 1, slug } as Page | Post }}
      />
    </NextIntlClientProvider>,
  )

const href = () => screen.getByRole('link').getAttribute('href')

afterEach(cleanup)

describe('CMS links to the home page', () => {
  it.each(['pl', 'en'])('point to the %s locale root', (locale) => {
    renderLink(locale, 'pages', 'home')
    expect(href()).toBe(`/${locale}`)
  })

  it('leave other targets alone, including a post with the slug "home"', () => {
    renderLink('pl', 'posts', 'home')
    expect(href()).toBe('/pl/posts/home')
    cleanup()
    renderLink('pl', 'pages', 'kontakt')
    expect(href()).toBe('/pl/kontakt')
  })
})
