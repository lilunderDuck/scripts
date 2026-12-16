import type { ConfigEnv, ESBuildOptions } from "vite"
import path from "node:path"
// ...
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
      macroPlugin('./duckutils/@types/macro.d.ts', isDevMode),
      httpDebugLogPlugin()
    ],
    build: {
      target: 'esnext',
      outDir: "./build/dist"
    },
    esbuild: {
      ...esbuildOptions,
      define: {
        TOAST_DEBUG: `${isDevMode}`
      }
    },
    publicDir: "./public",
    resolve: {
      alias: {
        "~": path.resolve(__dirname, "./frontend"),
        "duckutils": path.resolve(__dirname, "./duckutils")
      }
    }
  } 
}