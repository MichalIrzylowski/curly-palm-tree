const redirects = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header',
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  // The home page is served at the locale root; `/home` would duplicate it.
  const homeRedirects = [
    { source: '/:locale(pl|en)/home', destination: '/:locale', permanent: true },
    { source: '/home', destination: '/pl', permanent: true },
  ]

  const redirects = [internetExplorerRedirect, ...homeRedirects]

  return redirects
}

export default redirects
