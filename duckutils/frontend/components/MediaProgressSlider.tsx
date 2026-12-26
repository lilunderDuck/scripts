import { createSignal, Show, splitProps } from "solid-js"
// ...
import { css } from "molcss"
// ...
// ...
import { RangeInput } from "./input"
import { type createMediaPlayer, type MediaPlayer } from "../hooks"
import type { EventHandler } from "../types"
import { formatSecondsToMMSS } from "../utils"

const slider = css`
  width: 100%;
  position: relative;
`

const slider__input = css`
  width: 100%;
  cursor: pointer;
`

const slider__buffered = css`
  width: var(--slider-buffered-progress);
  background-color: var(--surface0);
  z-index: 0;
  border-radius: 6px;
`

const slider__tooltip = css`
  position: absolute;
  bottom: 100%;
  left: var(--hover-left-px);
  transform: translateX(-50%);
  background-color: var(--base);
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  margin-bottom: 8px; 
`

interface IMediaProgressSliderProps {
  /**The `MediaPlayer` object itself, can be created by using `createMediaPlayer` hook. 
   * @see {@link createMediaPlayer}
   * @see {@link MediaPlayer}
   */
  player$: MediaPlayer<"video" | "audio">
  /**Prevents the slider from being dragged or not by setting this prop here */
  disabled?: boolean
  class$?: string
}

/**A component that renders the current progress of a video/audio and handles seeking. 
 * 
 * @example
 * ```
 * const mediaPlayer = createMediaPlayer("video") // or "audio"
 * 
 * // use it inside a component.
 * <MediaProgressSlider 
 *   player$={mediaPlayer}
 *   disabled={true}
 * />
 * <mediaPlayer.Player$ />
 * ```
 * 
 * @see {@link createMediaPlayer()}
 * @see {@link IMediaProgressSliderProps}
 * @returns 
 */
export function MediaProgressSlider(props: IMediaProgressSliderProps) {
  const [, itsProps] = splitProps(props, ["player$", "class$"])
  const [isDragging, setIsDragging] = createSignal(false)
  const [dragProgress, setDragProgress] = createSignal(0)

  const [isHovering, setIsHovering] = createSignal(false)
  const [hoverLeftPx, setHoverLeftPx] = createSignal(0)
  const [hoverTime, setHoverTime] = createSignal("")

  const inputIsSliding: EventHandler<"input", "onInput"> = (inputEvent) => {
    const newProgressPercentage = parseFloat(inputEvent.currentTarget.value)
    setIsDragging(true)
    setDragProgress(newProgressPercentage)
    updateProgress(newProgressPercentage, false)
  }

  const updateNewProgress: EventHandler<"input", "onChange"> = () => {
    setIsDragging(false)
    updateProgress(dragProgress(), true)
  }

  const updateProgress = (newProgressPercentage: number, shouldUpdate: boolean) => {
    props.player$.changeCurrentTime$(
      props.player$.totalDuration$() * (newProgressPercentage / 100),
      shouldUpdate
    )
  }
  
  const getCurrentProgress = () => {
    return isDragging() ? dragProgress() : getCurrentProgressPercentage(props.player$.currentDuration$(), props.player$.totalDuration$())
  }

  const TOOLTIP_HALF_WIDTH = 35 
  const onMovingYourMouse: EventHandler<"div", "onMouseMove"> = (mouseEvent) => {
    const rect = mouseEvent.currentTarget.getBoundingClientRect()
    const hoverX = mouseEvent.clientX - rect.left
    
    const percentage = Math.max(0, Math.min(100, (hoverX / rect.width) * 100))
    const clampedX = Math.max(TOOLTIP_HALF_WIDTH, Math.min(rect.width - TOOLTIP_HALF_WIDTH, hoverX))
    
    setHoverLeftPx(clampedX)

    const totalDuration = props.player$.totalDuration$()
    const hoverSeconds = totalDuration * (percentage / 100)
    setHoverTime(formatSecondsToMMSS(hoverSeconds))
  }

  return (
    <div 
      id="progressSlider"
      style={`--slider-progress:${getCurrentProgress()}%;--hover-left-px:${hoverLeftPx()}px`} 
      class={`${slider} ${props.class$ ?? ""}`}
      onMouseMove={onMovingYourMouse}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <Show when={isHovering()}>
        <div class={slider__tooltip}>
          {hoverTime()}
        </div>
      </Show>
      <div 
        class={slider__buffered} 
        style={`--slider-buffered-progress:${props.player$.bufferedProgress$()}%`}
      />
      <RangeInput
        class={slider__input}
        min={0}
        max={100}
        step={0.0000001}
        value={getCurrentProgress()}
        onInput={inputIsSliding}
        onChange={updateNewProgress}
        id="progressSlider__input"
        {...itsProps}
      />
    </div>
  )
}

function getCurrentProgressPercentage(currentProgressInSeconds: number, mediaTotalDuration: number) {
  const progress = (currentProgressInSeconds / mediaTotalDuration) * 100
  // progress can somehow be Infinity, no clue, gonna slap this check
  if (progress === Infinity || isNaN(progress)) {
    return 0
  }

  return progress
}