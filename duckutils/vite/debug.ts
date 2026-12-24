import { Plugin } from "vite"
import { readFileSync } from "node:fs"
import path from "node:path"
import strip from "@rollup/plugin-strip";

export function debugLogPlugin(isDevMode: boolean): Plugin[] {
  return [
    {
      name: 'fancy-http-debug-log',
      transformIndexHtml: isDevMode ? () => {
        return [
          {
            tag: 'script',
            children: readFileSync(path.resolve(__dirname, './debug-hook.js'), { encoding: "utf-8" }),
            injectTo: 'head',
          }
        ];
      } : undefined
    },
    // @ts-ignore
    {
      ...strip({
        include: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx'],
        functions: ['debugInfo', 'debugWarn', 'debugError'],
      }),
      apply: "build"
    }
  ]
}