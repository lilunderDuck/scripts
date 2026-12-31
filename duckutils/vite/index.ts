import type { ConfigEnv, ESBuildOptions, UserConfig } from "vite"
import path from "node:path"
import type { RANDOM_STRING } from "macro-def"
// ...
import molcssPlugin from "molcss/vite-plugin"
import solidPlugin from 'vite-plugin-solid'
// ...
import { macroPlugin } from "./macros/main"
import { debugLogPlugin } from "./debug"
import { noFlashbangOnOpenPlugin } from "./no-flashbang"

/**This is just a bunch of common `vite` config slapped into this function.
 * 
 * The config predefined the following things:
 * - Build output is put into `./build/dist` folder.
 * - Defines some global constants.
 * - Automatically remove `console.*` and `debugger` calls on production build.
 * - Adds some macro calls and debugging stuff.
 * - Inject some style to change the page background color, so that I
 * don't get literal flashbang when I opened in a dark room.
 * 
 * @example
 * ```ts
 * import { defineConfig } from 'vite'
 * import { config } from './duckutils/vite'
 * 
 * export default defineConfig((options) => {
 *   const defaultConfig = config(options, import.meta.dirname, 3000)
 *   // ... directly modify defaultConfig if you want ...
 *   return defaultConfig
 * }
 * ```
 * 
 * @param configEnv the `vite` config env, see the example above on how you
 * can do it.
 * @param basePath this is a workaround argument to resolve the import alias of
 * `duckutils` (this one) and `~` (the project root path). 
 * 
 * Just pass in `__dirname` or `import.meta.dirname` into this.
 * @param backendPort the backend port, must match with the golang server port.
 * @see {@link TOAST_DEBUG} (and scroll down) for predefined constants.
 * @see {@link RANDOM_STRING()} for all macro functions.
 * @see {@link noFlashbangOnOpenPlugin()}
 * @see {@link debugLogPlugin()}
 * @see {@link macroPlugin()}
 * @returns predefined `UserConfig`
 */
export function config(configEnv: ConfigEnv, basePath: string, backendPort: number): UserConfig {
  const isDevMode = configEnv.command !== "build"

  const esbuildOptions = isDevMode ? {} : {
    drop: ['console', 'debugger']
  } as ESBuildOptions

  return {
    plugins: [
      solidPlugin(), 
      molcssPlugin({
        content: ['frontend/**/*.{js,jsx,ts,tsx}', 'duckutils/frontend/**/*.{js,jsx,ts,tsx}'],
      }),
      macroPlugin('./duckutils/@types/macro.ts', isDevMode),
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