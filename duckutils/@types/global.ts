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
}

export {}