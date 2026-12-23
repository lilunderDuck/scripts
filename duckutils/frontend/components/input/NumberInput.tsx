import { css } from "molcss"
import { createSignal, Show, splitProps } from "solid-js"
import { BsX } from "solid-icons/bs"
// ...
import { Label } from "../Label"
import { Button, ButtonVariant } from "../Button"
import type { FieldElementProps, IBaseInputProps } from "./types"
import type { Ref } from "../../types"

const input__inputSection = css`
  padding-bottom: 10px;
  user-select: none;
`

const input__inputWrap = css`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 5px;
`

const input__input = css`
  width: 100%;
  resize: none;
  background-color: var(--base);
  padding-inline: 10px;
  padding-block: 5px;
`

const input__inputErrorText = css`
  color: var(--red);
`

const input__inputLabel = css`
  user-select: none;
`

interface INumberInputProps extends IBaseInputProps<number>, FieldElementProps<"input"> {
  min?: number
  max?: number
}

/**Fancier version of `<input type="number" />`, came with a clear button 
 * as default as well.
 * 
 * @param props see `INumberInputProps` for more options.
 * @see {@link INumberInputProps}
 */
export function NumberInput(props: INumberInputProps) {
  const [, inputProps] = splitProps(props, ['label'])

  const [shouldDisableCloseButton, setShouldDisableCloseButton] = createSignal(props.value === undefined)

  const INPUT_ID = `i_${Math.floor(Math.random() * 100)}`
  let inputRef!: Ref<"input">

  const makeSureToGetInputRef = (ref: Ref<"input">) => {
    if (props.ref) {
      props.ref(ref)
    }
    inputRef = ref
  }

  return (
    <section class={input__inputSection}>
      <Show when={props.label}>
        <Label for={INPUT_ID} class={input__inputLabel}>
          {props.label}
        </Label>
      </Show>
      <div class={input__inputWrap}>
        <input
          {...inputProps}
          onInput={(inputEvent) => {
            const currentValue = parseFloat(inputEvent.currentTarget.value)
            setShouldDisableCloseButton(isNaN(currentValue))
            props.onChange?.(inputEvent)
          }}
          class={input__input}
          type="number"
          spellcheck={false}
          autocomplete="off"
          id={INPUT_ID}
          ref={makeSureToGetInputRef}
        />
        <Button disabled={shouldDisableCloseButton()} variant$={ButtonVariant.DANGER} onClick={() => {
          inputRef.value = ""
          setShouldDisableCloseButton(true)
        }}>
          <BsX />
          Clear
        </Button>
      </div>
      {props.error$ && <span class={input__inputErrorText}>{props.error$}</span>}
    </section>
  )
}