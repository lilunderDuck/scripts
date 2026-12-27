import { type Accessor, createEffect, createSignal, type JSX, onCleanup } from "solid-js"
// ...
import type { HTMLAttributes, Ref } from "../types"
import { type MediaProgressSlider } from "../components" // docs only
import { LOG_DEBUG_LABEL, LOG_ERR_LABEL, LOG_WARN_LABEL } from "macro-def"

type CompatibleMediaType = "audio" | "video"
type MediaPlayerProps<T extends CompatibleMediaType> = Omit<
  HTMLAttributes<T>,
  "onProgress" | "onPlaying" | "onCanPlayThrough" | "onEnded" | "onTimeUpdate" |
  "ref" | "preload"
>


interface IMediaPlayerListener {
  onEnded$(): void
}

export const enum MediaState {
	LOADING,
	PLAYING,
	PAUSED,
	ERROR,
	COMPLETED,
}

/**All possible value of `HTMLMediaElement`'s `networkState` read-only property.
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/networkState#value
 */
const enum MediaNetworkState {
  /**There is no data yet. Also, `readyState` is `HAVE_NOTHING`. */
	NETWORK_EMPTY = 0,
  /**`HTMLMediaElement` is active and has selected a resource, but is not using the network. */
	NETWORK_IDLE = 1,
  /**The browser is downloading `HTMLMediaElement` data. */
	NETWORK_LOADING = 2,
  /**No `HTMLMediaElement` source found. */
	NETWORK_NO_SOURCE = 3
}

// oh god, how many time do I have to look at my mess here...
// I think I'm going insane

const ERROR_MESSAGE_MAPPING: Record<MediaNetworkState, string> = {
  [MediaNetworkState.NETWORK_EMPTY]: "NETWORK_EMPTY: there's no data yet.",
  [MediaNetworkState.NETWORK_IDLE]: "NETWORK_IDLE: the audio/video is currently not using the network.",
  [MediaNetworkState.NETWORK_LOADING]: "NETWORK_LOADING: current audio/video is still loading.",
  [MediaNetworkState.NETWORK_NO_SOURCE]: "NETWORK_NO_SOURCE: The audio/video is corrupted or in a unsupported format, or the src is not found.",
}

interface IMediaPlayerHandler<T extends CompatibleMediaType> {
  /**The current state of the media player. All possible state can be:
   * ```
   * MediaState.LOADING
   * MediaState.PLAYING
   * MediaState.PAUSED
   * MediaState.ERROR
   * MediaState.COMPLETED
   * ```
   * 
   * @default MediaState.LOADING
   * @see {@link MediaState}
   */
  state$: Accessor<MediaState>
  /**The total length of the current media file in seconds. */
  totalDuration$: Accessor<number>
  /**The buffered (downloaded) **in percentage** of the media file, from `0` to `100`.
   * @default 0 // percent
   */
  bufferedProgress$: Accessor<number>
  /**The current playback timestamp of the media in seconds. 
   * @default 0 // second
   */
  currentDuration$: Accessor<number>
  /**Changes the current playback timestamp.
   * @param time the new timestamp in seconds.
   * @param shouldUpdateTime optional. Set to `false` during slider dragging to temporarily 
   * prevent updating current media time. Default is `true`.
   */
  changeCurrentTime$(time: number, shouldUpdateTime?: boolean): void
  /**Pauses the current media player */
  pause$(): void
  /**Plays/Resumes media playback */
  play$(): void
  /**Sets the media volume.
   * @param volume A value from `0` (muted) to `100` (full volume).
   */
  setVolume$(volume: number): void
  /**Switches the media player source URL and resets current progress.
   * @param src the URL of the new audio or video file.
   * @note calling `changeSource$()` again will reload the current existing audio/video. 
   */
  changeSource$(src?: string): void
  /**Gets the direct underlying HTML5 `<audio>` or `<video>` element reference. */
  ref$(): Ref<T>,
  /**Gets the current volume level. 
   * @default 100 // percent
   */
  volume$: Accessor<number>,
  /**Reactive boolean indicating whether the player is currently muted. */
  isMuted$: Accessor<boolean>,
  /**Toggles the media player to be muted. */
  toggleMute$(): void
  /**Gets the detailed error message if `state$` enters `MediaState.ERROR` state.*/
  errorMessage$(): string | undefined,
  /**The player component, it's already handles event listeners and stuff.
   * @example
   * ```tsx
   * const player = createMediaPlayer("video")
   * // ... do something with the player ...
   * 
   * <player.Player$ src="video.mp4" class="my-video-style" />
   * ```
   * 
   * @see {@link MediaPlayerProps}
   */
  Player$(props: MediaPlayerProps<T>): JSX.Element
}

/**A hook handles raw HTML5 `<audio>` and `<video>` media event states and a lot of black magic.
 * @param type      the type of media element, can be `"audio"` or `"video"`
 * @param listener  optional event listener to listen to some events.
 * @returns you might need to see {@link IMediaPlayerHandler} for this.
 * @see {@link IMediaPlayerListener} for optional event listener.
 * @see {@link IMediaPlayerHandler} for this hook return value.
 * @see {@link CompatibleMediaType} for element type that is compatible with this hook.
 * @see {@link MediaProgressSlider} - helper component to see the current progress of 
 * the media player and handle seeking.
 */
export function createMediaPlayer<T extends CompatibleMediaType>(
  type: T, 
  listener?: Partial<IMediaPlayerListener>
): IMediaPlayerHandler<T> {
  const [mediaState, setMediaState] = createSignal(MediaState.LOADING)
  const [duration, setDuration] = createSignal(0)
  const [buffered, setBuffered] = createSignal(0)
  const [currentDuration, setCurrentDuration] = createSignal(0)
  const [currentVolume, setCurentVolume] = createSignal(100)

  console.assert(type == "audio" || type == "video", "invalid media player type:", type)

  if (TOAST_DEBUG) {
    const stateMapping: Record<MediaState, string> = {
      [MediaState.COMPLETED]: 'MediaState.COMPLETED',
      [MediaState.PLAYING]: 'MediaState.PLAYING',
      [MediaState.PAUSED]: 'MediaState.PAUSED',
      [MediaState.ERROR]: 'MediaState.ERROR',
      [MediaState.LOADING]: 'MediaState.LOADING',
    }

    createEffect(() => {
      LOG_DEBUG_LABEL("player", "state changed to:", stateMapping[mediaState()])
    })
  }

  let mediaRef!: Ref<T>
  let detailErrorMessage = ""
  // flag to make sure that the media player does not update
  // if we call changeCurrentTime(newTime, false /* don't update */)
  //
  // this is because if we have a slider and you try to drag it, the
  // current time will be flickering between the updated time and the current progress.
  let shouldUpdateCurrentTime = true
  
  const mediaProps: HTMLAttributes<T> = {
    preload: "metadata",
    onLoadedData() {
      setMediaState(MediaState.LOADING)
    },
    onPlaying() {
      setMediaState(MediaState.PLAYING)
    },
    onCanPlayThrough() {
      console.assert(mediaRef != undefined, "accessing mediaRef too early!!")

      if (mediaRef.paused) {
        setMediaState(MediaState.PAUSED)
      }

      setDuration(mediaRef.duration)
      LOG_DEBUG_LABEL("player", "total duraction updated, duration:", mediaRef.duration, "seconds")
    },
    onEnded() {
      listener?.onEnded$?.()
      setMediaState(MediaState.COMPLETED)
    },
    onError() {
      console.assert(mediaRef != undefined, "NullPointerException: accessing mediaRef too early!!")
      debugErrorLabel("player", `ERROR DURING MOD, I mean... ${type}... LOADING\n`, "networkState:", mediaRef.networkState)

      detailErrorMessage = ERROR_MESSAGE_MAPPING[mediaRef.networkState as MediaNetworkState]
      console.assert(detailErrorMessage != undefined, "could not get the detail error message for networkState", mediaRef.networkState, ", case is not being handled or invalid.")

      setMediaState(MediaState.ERROR)
    },
    onTimeUpdate() {
      const currentMediaTime = mediaRef.currentTime

      if (TOAST_DEBUG && !shouldUpdateCurrentTime) {
        LOG_DEBUG_LABEL("player", "current time won't be updated")
      }

      if (shouldUpdateCurrentTime) {
        setCurrentDuration(currentMediaTime)
      }

      const duration = mediaRef.duration
      const buffered = mediaRef.buffered
      if (duration <= 0) return

      for (let i = 0; i < buffered.length; i++) {
        if (buffered.start(buffered.length - 1 - i) < currentMediaTime) {
          const bufferedProgress = (mediaRef.buffered.end(mediaRef.buffered.length - 1 - i) * 100) / duration
          setBuffered(bufferedProgress)
          break
        }
      }
    }
  }

  const pause = () => {
    console.assert(mediaRef != undefined, "accessing mediaRef too early!!")

    mediaRef.pause()
    setMediaState(MediaState.PAUSED)
    LOG_DEBUG_LABEL("player", "paused", mediaRef.src)
  }

  const changeSource = (src?: string) => {
    console.assert(mediaRef != undefined, "accessing mediaRef too early!!")
    
    setMediaState(MediaState.LOADING)
    mediaRef.src = src ?? mediaRef.src
    setCurrentDuration(0)

    LOG_DEBUG_LABEL("player", "source changed:", src)
  }

  const play = () => {
    console.assert(mediaRef != undefined, "accessing mediaRef too early!!")

    const isEnded = currentDuration() === duration()
    if (isEnded) {
      LOG_DEBUG_LABEL("player", "detected that the media has finished playing, resetting current progress back to 0")
      setCurrentDuration(0)
    }
    mediaRef.currentTime = currentDuration()

    if (mediaRef.readyState >= 3) {
      tryPlayingThis()
      return
    }
  
    LOG_DEBUG_LABEL("player", "media not ready!! waiting for 'canplay' event...")
    const handleCanPlay = async () => {
      LOG_DEBUG_LABEL("player", "GOT 'canplay' signal, attempting to play now")
      mediaRef.removeEventListener("canplay", handleCanPlay)
      await tryPlayingThis()
    }
    
    mediaRef.addEventListener("canplay", handleCanPlay)
  }

  const tryPlayingThis = async () => {
    try {
      await mediaRef.play()
      LOG_DEBUG_LABEL("player", "playing", mediaRef.src)
    } catch (error: any) {
      if (error.name === "AbortError") {
        LOG_WARN_LABEL("player", "play request safely aborted by a newer load request.")
        return
      }

      LOG_ERR_LABEL("player", error)
    }
  }

  const changeVolume = (volume: number) => {
    console.assert(!isNaN(volume), "volume is not a number")
    console.assert(volume >= 0 && volume <= 100, "volume must not be negative and must not over 100. Your current volume is:", volume)

    mediaRef.volume = volume / 100
    setCurentVolume(volume)

    LOG_DEBUG_LABEL("player", "volume changed to:", volume)
  }

  const changeCurrentTime = (time: number, update = true) => {
    if (time < 0) {
      debugWarnLabel("player", "provided a negative time", time, "seconds, falling back to", 0, "second.")
      time = 0
    }

    setCurrentDuration(time)
    shouldUpdateCurrentTime = update
    // patch: in case I want to change the current time very early
    if (update && mediaRef) {
      mediaRef.currentTime = time
      LOG_DEBUG_LABEL("player", "current time changed to", time, "seconds")
    }
  }

  const isMuted = () => currentVolume() === 0

  const toggleMute = () => {
    setCurentVolume(isMuted() ? 100 : 0)
    mediaRef.muted = isMuted()
    LOG_DEBUG_LABEL("player", "muted:", isMuted())
  }

  onCleanup(() => {
    LOG_DEBUG_LABEL("player", "cleaning up...")
    // @ts-ignore
    mediaRef = null
  })

  return {
    state$: mediaState,
    totalDuration$: duration,
    bufferedProgress$: buffered,
    currentDuration$: currentDuration,
    changeCurrentTime$: changeCurrentTime,
    pause$: pause,
    play$: play,
    setVolume$: changeVolume,
    changeSource$: changeSource,
    ref$: () => mediaRef,
    volume$: currentVolume,
    isMuted$: isMuted,
    toggleMute$: toggleMute,
    errorMessage$: () => detailErrorMessage,
    Player$: (props: MediaPlayerProps<T>) => (
      type == "audio" ?
        // @ts-ignore
        <audio ref={mediaRef} {...props} {...mediaProps} /> :
        // @ts-ignore
        <video ref={mediaRef} {...props} {...mediaProps} />
    )
  }
}

export type MediaPlayer<T extends "audio" | "video"> = ReturnType<typeof createMediaPlayer<T>>