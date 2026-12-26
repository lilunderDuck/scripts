import { IoVolumeHigh, IoVolumeLow, IoVolumeMedium, IoVolumeMute } from "solid-icons/io"
import { Show } from "solid-js"

interface IVolumeIconProps {
	currentVolume$: number
	iconSize$?: number
}

export function VolumeIcon(props: IVolumeIconProps) {
	return (
		<>
			<Show when={props.currentVolume$ === 0}>
				<IoVolumeMute size={props.iconSize$} />
			</Show>

			{/* Magic number here, don't ask, I just divide 100 by 3 and then renders the icon */}
			<Show when={props.currentVolume$ < 33 && props.currentVolume$ > 0}>
				<IoVolumeLow size={props.iconSize$} />
			</Show>

			<Show when={props.currentVolume$ < 66 && props.currentVolume$ >= 33}>
				<IoVolumeMedium size={props.iconSize$} />
			</Show>

			<Show when={props.currentVolume$ >= 66}>
				<IoVolumeHigh size={props.iconSize$} />
			</Show>
		</>
	)
}