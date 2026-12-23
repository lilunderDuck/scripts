export type BaseOnChangeHandler<T extends any> = {
  onChange$(value: T): any
}

/**A type to present all type of custom input.
 * @template T a generic type for basically any value that this input might present.
 */
export interface IBaseInputProps<T extends any> {
  /**The value you want to pass into the input as its initial value. */
  value?: T
  /**Label text for the input. Won't render if you pass nothing. */
  label?: string
  /**Placeholder text for the input. */
  placeholder?: string
  /**Whenever you want to require someone to must put something into this input. */
  required?: boolean
  /**Display the scary red-text error for this input. */
  error$?: [string, ...string[]] | null
}