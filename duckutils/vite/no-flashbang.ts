import type { Plugin } from "vite"

export function noFlashbangOnOpenPlugin(): Plugin {
  return {
    name: 'no-flashbang-on-open',
    transformIndexHtml() {
      return [
        {
          tag: 'style',
          children: 'html {background-color: #11111b;}', // -> var(--crust)
          injectTo: 'body',
          attrs: {
            'data-why': "prevent flashbang when reload/open this"
          }
        }
      ];
    }
  }
}