import type { ConfigEnv, ESBuildOptions } from "vite"
import molcssPlugin from "molcss/vite-plugin"
import solidPlugin from 'vite-plugin-solid'
import { macroPlugin } from "./macros/main"
import { httpDebugLogPlugin } from "./http-debug-log"

export function config({ command }: ConfigEnv) {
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
      macroPlugin('../@types/macro.d.ts', isDevMode),
      httpDebugLogPlugin()
    ],
    server: {
      port: 3000,
    },
    build: {
      target: 'esnext',
      outDir: "./build/dist"
    },
    esbuild: {
      ...esbuildOptions,
      define: {
        TOAST_DEBUG: isDevMode
      }
    },
    publicDir: "./public",
    resolve: {
      alias: {
        "~": "./frontend",
        "duckutils": "./duckutils"
      }
    }
  } 
}