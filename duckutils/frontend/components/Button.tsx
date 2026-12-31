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

const button__textDark = css`
  color: var(--surface0);
  &:not(:disabled):hover {
    color: var(--crust);
  }
`

const button__textLight = css`
  color: var(--overlay2);
  &:not(:disabled):hover {
    color: var(--text);
  }
`

export const enum ButtonVariant {
  DEFAULT,
  SECONDARY,
  DANGER,
  WARNING,
  NO_BACKGROUND,
  /**Matches with app's default background, which is just `var(--crust)`. */
  MATCH_BACKGROUND,
}

export const enum ButtonSize {
  DEFAULT,
  ICON,
  ICON_LARGE
}

const BUTTON_BG_MAPPING: Record<ButtonVariant, string> = {
  [ButtonVariant.MATCH_BACKGROUND]: css`
    background-color: var(--crust);
    &:not(:disabled):hover {
      background-color: var(--surface2);
    }

    &:not(:disabled):focus-visible {
      outline-color: var(--surface2);
    }
  `,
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

interface IButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant$?: ButtonVariant
  size$?: ButtonSize
}

/**A interactive rectangle (button) that you *will* click no matter what it says.
 * Does not really take 400 hours to design.
 * @param props see `IButtonProps` for this.
 * @see {@link IButtonProps} <- this one.
 * @see {@link ButtonVariant} for all button variant you can use.
 * @see {@link ButtonSize} for all button size you can use.
 */
export function Button(props: IButtonProps) {
  const [, itsProps] = splitProps(props, ["variant$", "size$"])

  const thisButtonVariant = props.variant$ ?? ButtonVariant.DEFAULT
  const buttonTextColor =
    thisButtonVariant == ButtonVariant.DEFAULT ||
    thisButtonVariant == ButtonVariant.MATCH_BACKGROUND ||
    thisButtonVariant == ButtonVariant.NO_BACKGROUND ? 
      button__textLight : 
      button__textDark

  return (
    <button 
      {...itsProps} 
      class={`${button} ${buttonTextColor} ${BUTTON_SIZE_MAPPING[props.size$ ?? ButtonSize.DEFAULT]} ${BUTTON_BG_MAPPING[props.variant$ ?? ButtonSize.DEFAULT]} ${props.class ?? ""}`}
    />
  )
}