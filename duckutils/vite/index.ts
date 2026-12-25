import type { ConfigEnv, ESBuildOptions, UserConfig } from "vite"
import path from "node:path"
// ...
import molcssPlugin from "molcss/vite-plugin"
import solidPlugin from 'vite-plugin-solid'
// ...
import { macroPlugin } from "./macros/main"
import { debugLogPlugin } from "./debug"
import { noFlashbangOnOpenPlugin } from "./no-flashbang"

export function config({ command }: ConfigEnv, basePath: string, backendPort: number): UserConfig {
  const isDevMode = command !== "build"

  const esbuildOptions = isDevMode ? {} : {
    drop: ['console', 'debugger']
  } as ESBuildOptions

  return {
    plugins: [
      solidPlugin(), 
      molcssPlugin({
        content: ['frontend/**/*.{js,jsx,ts,tsx}', 'duckutils/frontend/**/*.{js,jsx,ts,tsx}'],
      }),
      macroPlugin('./duckutils/macro.d.ts', isDevMode),
      debugLogPlugin(isDevMode),
      noFlashbangOnOpenPlugin()
    ],
    build: {
      target: 'esnext',
      outDir: "./build/dist"
    },
    esbuild: {
      ...esbuildOptions,
      define: {
        TOAST_DEBUG: `${isDevMode}`,
        TOAST_BACKEND_PORT: `${backendPort}`
      }
    },
    publicDir: "./public",
    resolve: {
      preserveSymlinks: true,
      alias: {
        "~": path.resolve(basePath, "./frontend"),
        "duckutils": path.resolve(basePath, "./duckutils")
      }
    }
  } 
}