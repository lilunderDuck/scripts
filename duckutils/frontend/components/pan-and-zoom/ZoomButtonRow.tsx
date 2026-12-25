import { type ParentProps } from "solid-js"
import { TbZoomCancel, TbZoomIn, TbZoomOut } from 'solid-icons/tb'
// ...
import { css } from "molcss"
// ...
// ...
import { useZoomAndPanContext } from "./ZoomAndPanProvider"
import { Tooltip } from "../Tooltip"
import { Button, ButtonSize, ButtonVariant } from "../Button"

const buttonRow__root = css`
  gap: 5px;
  user-select: none;
  padding-inline: 10px;
  padding-block: 5px;
  display: flex;
  align-items: center;
`

const buttonRow__scaleText = css`
  min-width: 3rem;
  background-color: var(--base);
  padding-inline: 5px;
  padding-block: 4px;
  border-radius: 6px;
  text-align: center;
`

interface IZoomButtonRowProps { 
  disabled$?: boolean
  class$?: string
  iconSize$?: number 
}

export function ZoomButtonRow(props: ParentProps<IZoomButtonRowProps>) {
  const { unzoom$, zoom$, reset$, zoomScale$ } = useZoomAndPanContext()

  return (
    <div class={`${buttonRow__root} ${props.class$ ?? ""}`}>
      <Tooltip label$="Reset to default zoom">
        <Button 
          size$={ButtonSize.ICON_LARGE} 
          variant$={ButtonVariant.NO_BACKGROUND} 
          onClick={reset$} 
          disabled={props.disabled$ || zoomScale$() === 1}
        >
          <TbZoomCancel size={props.iconSize$ ?? 16} />
        </Button>
      </Tooltip>
      <Tooltip label$="Zoom out">
        <Button 
          size$={ButtonSize.ICON_LARGE} 
          variant$={ButtonVariant.NO_BACKGROUND} 
          onClick={unzoom$} 
          disabled={props.disabled$ || zoomScale$() === 0}
        >
          <TbZoomOut size={props.iconSize$ ?? 16} />
        </Button>
      </Tooltip>
      <Tooltip label$="Zoom in">
        <Button 
          size$={ButtonSize.ICON_LARGE} 
          variant$={ButtonVariant.NO_BACKGROUND} 
          onClick={zoom$}
          disabled={props.disabled$}
        >
          <TbZoomIn size={props.iconSize$ ?? 16} />
        </Button>
      </Tooltip>
      <span class={buttonRow__scaleText}>
        {zoomScale$()}x
      </span>
      {props.children}
    </div>
  )
}