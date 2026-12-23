import { Anchor, Arrow, Content, Portal, Root, type RootProps, Trigger } from "@corvu/tooltip"
import { type ParentProps, type JSX, Show } from "solid-js"
// ...
import { css } from "molcss"
import "./Tooltip.css"

const tooltip__content = css`
  background-color: var(--surface0);
  padding-inline: 10px;
  padding-block: 5px;
  max-width: 30rem;
  user-select: none;
`

interface ITooltipProps {
  label$: JSX.Element
  placement$?: RootProps["placement"]
  outlineColor$?: string
  anchorClass$?: string
}

export function Tooltip(props: ParentProps<ITooltipProps>) {
  return (
    <Show when={props.label$} fallback={props.children}>
      <Root openDelay={500} closeDelay={0} placement={props.placement$} floatingOptions={{
        offset: {
          // confusing name for "tooltipOffset", my god
          mainAxis: 15
        },
        flip: true,
        shift: true
      }}>
        <Anchor class={props.anchorClass$}>
          <Trigger as="div">
            {props.children}
          </Trigger>
        </Anchor>
        <Portal>
          <Content class={`${tooltip__content} tooltip__content`}>
            {props.label$}
            <Arrow class={`${css`color: var(--surface0);`} tooltip__arrow`} />
          </Content>
        </Portal>
      </Root>
    </Show>
  )
}