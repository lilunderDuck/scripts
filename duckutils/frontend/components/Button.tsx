import { type JSX, splitProps } from "solid-js"
// ...
import { css } from "molcss"

const button = css`
  display: flex;
  justify-content: center;
  align-items: center;
  overflow-x: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  outline: 4px solid transparent;
  color: var(--button-text-color);
  user-select: none;
  outline: 4px solid transparent;
  &:disabled {
    opacity: 0.6;
  }
`

export const enum ButtonVariant {
  DEFAULT,
  SECONDARY,
  DANGER,
  WARNING
}

export const enum ButtonType {
  DEFAULT,
  ICON
}

const BUTTON_BG_MAPPING: Record<ButtonVariant, string> = {
  [ButtonVariant.DEFAULT]: css`
    background-color: var(--surface0);
    &:not(:disabled):hover {
      background-color: var(--surface2);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--surface2);
    }
  `,
  [ButtonVariant.SECONDARY]: css`
    background-color: var(--sky);
    &:not(:disabled):hover {
      background-color: var(--sapphire);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--sapphire);
    }
  `,
  [ButtonVariant.DANGER]: css`
    background-color: var(--maroon);
    &:not(:disabled):hover {
      background-color: var(--red);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--red);
    }
  `,
  [ButtonVariant.WARNING]: css`
    background-color: var(--yellow);
    &:not(:disabled):hover {
      background-color: var(--peach);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--peach);
    }
  `,
}

const BUTTON_TYPE_MAPPING: Record<ButtonType, string> = {
  [ButtonType.ICON]: css`
    width: 30px;
    height: 30px;
  `,
  [ButtonType.DEFAULT]: css`
    padding-inline: 10px;
    padding-block: 5px;
  `
}

const BUTTON_TEXT_STYLE_MAPPING = {
  SOMETHING_TOO_BRIGHT$: css`
    color: var(--overlay2);
    &:not(:disabled):hover {
      color: var(--text);
    }
  `,
  SOMETHING_TOO_DARK$: css`
    color: var(--surface0);
    &:not(:disabled):hover {
      color: var(--crust);
    }
  `
}

interface IButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant$?: ButtonVariant
  type$?: ButtonType
}

export function Button(props: IButtonProps) {
  const [, itsProps] = splitProps(props, ["variant$", "type$"])

  return (
    <button 
      {...itsProps} 
      class={`${button} ${BUTTON_TYPE_MAPPING[props.type$ ?? ButtonType.DEFAULT]} ${BUTTON_BG_MAPPING[props.variant$ ?? ButtonType.DEFAULT]} ${props.variant$ !== ButtonVariant.DEFAULT ? BUTTON_TEXT_STYLE_MAPPING.SOMETHING_TOO_BRIGHT$ : BUTTON_TEXT_STYLE_MAPPING.SOMETHING_TOO_DARK$} ${props.class ?? ""}`}
    />
  )
}