import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Dolos",
  description: "Source Code Plagiarism Detection",

  ignoreDeadLinks: [
    /^https?:\/\/localhost/
  ],

  themeConfig: {
    nav: [
      { text: 'Documentation', link: '/docs/' },
      { text: 'Examples', link: '/demo/' },
      { text: 'Use Dolos', link: 'https://dolos.ugent.be/server' },
    ],

    sidebar: [
      { text: "Introduction", link: "/docs/" },
      {
        text: 'Dolos',
        items: [
          { text: 'Use Dolos', link: '/docs/server' },
          { text: 'Use case: Dodona', link: '/docs/dodona' },
          { text: 'Self-host Dolos', link: '/docs/hosting-dolos' },
          { text: 'Dolos API', link: '/docs/api' },
        ]
      },
      {
        text: 'Dolos CLI & Library',
        items: [
          { text: 'Install Dolos CLI', link: '/docs/installation' },
          { text: 'Use Dolos CLI', link: '/docs/running' },
          { text: 'Run Dolos CLI using Docker', link: '/docs/docker' },
          { text: 'Add metadata', link: '/docs/adding-metadata' },
          { text: 'Report format', link: '/docs/output-files' },
          { text: 'Add new languages', link: '/docs/adding-languages' },
          { text: 'Use the Dolos libraries', link: '/docs/library' },
        ]
      },
      {
        text: 'About Dolos',
        items: [
          { text: 'How Dolos works', link: '/about/algorithm' },
          { text: 'Supported programming languages', link: '/about/languages' },
          { text: 'Changes in Dolos 3', link: '/about/dolos-3' },
          { text: 'Research publications', link: '/about/publications' },
          { text: 'Contact us', link: '/about/contact' },
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/dodona-edu/dolos' }
    ],

    search: {
      provider: 'local'
    },
  },

  vite: {
    resolve: {
      alias: {
        '@components': __dirname + '/components'
      }
    }
  }
})
