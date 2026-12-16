import { Plugin } from "vite"
import { readFileSync } from "node:fs"

export function httpDebugLogPlugin(): Plugin {
  return {
    name: 'fancy-http-debug-log',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          children: readFileSync('./debug-hook.ts', { encoding: "utf-8" }),
          injectTo: 'head',
        }
      ];
    },
  }
}