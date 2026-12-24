import { Plugin } from "vite"
import { readFileSync } from "node:fs"
import path from "node:path"

export function httpDebugLogPlugin(): Plugin {
  return {
    name: 'fancy-http-debug-log',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          children: readFileSync(path.resolve(__dirname, './debug-hook.js'), { encoding: "utf-8" }),
          injectTo: 'head',
        }
      ];
    },
  }
}