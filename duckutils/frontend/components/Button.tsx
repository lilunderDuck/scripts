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
  WARNING,
  NO_BACKGROUND
}

export const enum ButtonSize {
  DEFAULT,
  ICON,
  ICON_LARGE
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
  [ButtonVariant.NO_BACKGROUND]: css`
    background-color: transparent;
    &:not(:disabled):hover {
      background-color: var(--surface2);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--surface2);
    }
  `,
}

const BUTTON_SIZE_MAPPING: Record<ButtonSize, string> = {
  [ButtonSize.ICON]: css`
    width: 30px;
    height: 30px;
  `,
  [ButtonSize.DEFAULT]: css`
    padding-inline: 10px;
    padding-block: 5px;
  `,
  [ButtonSize.ICON_LARGE]: css`
    padding-inline: 0.475rem;
    padding-block: 0.475rem;
  `
}

const BUTTON_TEXT_STYLE_MAPPING = {
  SOMETHING_TOO_BRIGHT$: css`
    color: var(--surface0);
    &:not(:disabled):hover {
      color: var(--crust);
    }
  `,
  SOMETHING_TOO_DARK$: css`
    color: var(--overlay2);
    &:not(:disabled):hover {
      color: var(--text);
    }
  `
}

interface IButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant$?: ButtonVariant
  size$?: ButtonSize
}

export function Button(props: IButtonProps) {
  const [, itsProps] = splitProps(props, ["variant$", "size$"])

  const buttonTextColor = [ButtonVariant.DEFAULT, ButtonVariant.NO_BACKGROUND].includes(props.variant$ ?? ButtonVariant.DEFAULT) ? 
    BUTTON_TEXT_STYLE_MAPPING.SOMETHING_TOO_DARK$ : 
    BUTTON_TEXT_STYLE_MAPPING.SOMETHING_TOO_BRIGHT$

  return (
    <button 
      {...itsProps} 
      class={`${button} ${BUTTON_SIZE_MAPPING[props.size$ ?? ButtonSize.DEFAULT]} ${BUTTON_BG_MAPPING[props.variant$ ?? ButtonSize.DEFAULT]} ${buttonTextColor} ${props.class ?? ""}`}
    />
  )
}