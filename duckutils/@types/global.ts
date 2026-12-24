import { type config } from "../vite/index"
import { type startHeartbeat } from "../frontend/api"

declare global {
  /**A flag if the app is running on deverlopment/debug mode or not, if you don't like
   * to type `import.meta.env.DEV` everytime.
   * 
   * The value will be `true` if you're running `vite dev` and `false` otherwise.
   * 
   * Of course, any debug code will be stripped completely if you're running `vite build`.
   * 
   * @example
   * ```ts
   * if (TOAST_DEBUG) {
   *   // do some debug code here
   * }
   * ```
   */
  const TOAST_DEBUG: boolean

  /**The backend port. Really, nothing more.
   * 
   * This constants is used to resolving the backend server url. The url is then being used
   * for heartbeat and "calling" backend functions.
   * @see {@link config} for how to set the port.
   * @see {@link startHeartbeat} for the heartbeat explaination.
   */
  const TOAST_BACKEND_PORT: number

  /**Print a fancier version of `console.log()`
   * @note all `debugInfo()` calls will be completely stripped during build time. 
   * @param anything anything honestly, just like `console.log()`
   * @returns *nothing*
   */
  function debugInfo(...anything: any[]): void

  /**Print a fancier version of `console.warn()`
   * @note all `debugWarn()` calls will be completely stripped during build time. 
   * @param anything anything honestly, just like `console.warn()`
   * @returns *nothing*
   */
  function debugWarn(...anything: any[]): void

  /**Print a fancier version of `console.error()`
   * @note all `debugError()` calls will be completely stripped during build time. 
   * @param anything anything honestly, just like `console.error()`
   * @returns *nothing*
   */
  function debugError(...anything: any[]): void

  function debugInfoLabel(label: string, ...anything: any[]): void
  function debugWarnLabel(label: string, ...anything: any[]): void
  function debugErrorLabel(label: string, ...anything: any[]): void
}

export {}