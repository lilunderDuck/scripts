import { JSX } from "solid-js/jsx-runtime"
import { Ref } from "../../types"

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
  error$?: string | [string, ...string[]] | null
}

/**Field element props interface. Copied from `@formisch/solid` */
export type FieldElementProps<T extends "input" | "select" | "textarea"> = Partial<{
  /**The name attribute of the field element. */
  readonly name: string;
  /**Whether to autofocus the field element when there are errors. */
  readonly autofocus: boolean;
  /**The ref callback to register the field element. */
  readonly ref: (element: Ref<T>) => void;
  /**The focus event handler of the field element. */
  readonly onFocus: () => void;
  /**The input event handler of the field element. */
  readonly onInput: JSX.EventHandler<Ref<T>, InputEvent>;
  /**The change event handler of the field element. */
  readonly onChange: JSX.EventHandler<Ref<T>, Event>;
  /**The blur event handler of the field element. */
  readonly onBlur: () => void;
}>