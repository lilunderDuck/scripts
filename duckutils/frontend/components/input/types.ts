export type BaseOnChangeHandler<T extends any> = {
  onChange$(value: T): any
}

/**A type to present all type of custom input.
 * @template T a generic type for basically any value that this input might present.
 */
export interface IBaseInputProps<T extends any> {
  /**The value you want to pass into the input as its initial value. */
  value$?: T
  /**Label text for the input. */
  label$?: string
  /**Placeholder text for the input. */
  placeholder$?: string
  /**Fired when something has changed
   * @param value the new value of the input
   * @returns basically anything, ignore it.
   */
  onChange$(value: T): any
}