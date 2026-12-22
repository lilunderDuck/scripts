import { Show, splitProps } from "solid-js"
// ...
import { css } from "molcss"
// ...
import { Label } from "../Label"
import type { IBaseInputProps } from "./types"

const input__inputSection = css`
  padding-bottom: 10px;
`

const input__input = css`
  width: 100%;
  resize: none;
  background-color: var(--base);
  padding-inline: 10px;
  padding-block: 5px;
  margin-top: 5px;
`

const input__inputErrorText = css`
  color: var(--red);
`

interface ITextInputProps extends IBaseInputProps<string> {
  /**When set to `true`, the component will render a `textarea` instead,
   * or... multi-line text input.
   * 
   * @default undefined // renders <input> element (single-line text input).
   */
  multiline$?: boolean
  /**Set the amount of rows for multi-line text input. Only works if you set
   * `multiline$` to `true`.
   */
  rows?: number
}

/**A good old text input, it's fine.
 * @see {@link ITextInputProps} for this component options.
 */
export function TextInput(props: ITextInputProps) {
  const [, inputProps] = splitProps(props, ['label', 'error', 'multiline$'])

  const INPUT_ID = `i_${Math.floor(Math.random() * 100)}`

  const inputHandler = (inputEvent: InputEvent) => {
    props.onChange$((inputEvent.currentTarget as HTMLTextAreaElement | HTMLInputElement).value)
  }

  return (
    <section class={input__inputSection}>
      <Show when={props.label}>
        <Label for={INPUT_ID}>
          {props.label}
        </Label>
      </Show>
      <Show when={props.multiline$} fallback={
        <input
          {...inputProps}
          class={`${input__input}`}
          type="text"
          spellcheck={false}
          autocomplete="off"
          id={INPUT_ID}
          onInput={inputHandler}
        />
      }>
        <textarea
          {...inputProps}
          spellcheck={false}
          class={`${input__input}`}
          id={INPUT_ID}
          onInput={inputHandler}
        />
      </Show>
      {props.error && <span class={input__inputErrorText}>{props.error}</span>}
    </section>
  )
}