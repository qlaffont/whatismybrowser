import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { LanguageProvider } from '@/contexts/LanguageContext'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'What is My Browser? | Quel est mon navigateur ?',
      },
      {
        name: 'description',
        content:
          'Get detailed information about your browser, network, IP address, and NAT status. Obtenez des informations détaillées sur votre navigateur, réseau, adresse IP et statut NAT.',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
    scripts: [
      {
        children: `
          (function() {
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
              document.documentElement.classList.add('dark');
            }
          })();
        `,
      },
    ],
  }),

  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
        <Scripts />
      </body>
    </html>
  )
}
