import { css } from "molcss"
import { type Component, createEffect, createSignal, type ParentProps, Show } from "solid-js"
import { Portal } from "solid-js/web"

const dialog__root = css`
  width: 100%;
  height: 100%;
  background-color: #11111bb2;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--text);
  & > .dialog__content {
    padding-inline: 10px;
    padding-block: 5px;
    background-color: var(--crust);
    border: 4px solid var(--surface0);
  }
`

/**Interface representing for all dialog content. 
 * 
 * You might need to extend this interface, regardless of your dialog content component 
 * have any props or not.
 * 
 * @see {@link IDialogProps}
 */
export interface IDialogContentProps {
  /**Closes this dialog, that's literally it. */
  close$(): void
}

interface IDialogProps {
  /**The dialog content for this dialog.
   * 
   * Pass in `dialog__content` as the class to apply some basic style for the 
   * dialog content, like:
   * ```tsx
   * export default function DialogContent() {
   *   return <div class="dialog__content">...</div>
   * }
   * 
   * <Dialog dialogContent$={DialogContent} />
   * ```
   * @see {@link IDialogContentProps}
   */
  dialogContent$: Component<IDialogContentProps>
  triggerClass$?: string
  defaultOpened$?: boolean
}

/**Renders a centered modal overlay to demand things we do not care about 
 * (e.g., cookie banners, newsletter signups, or "Are you sure you want to 
 * delete your account?" confirmations).
 * @param props you might need to see {@link IDialogProps} for all options.
 * @see {@link IDialogProps}
 * @see {@link IDialogContentProps}
 */
export function Dialog(props: ParentProps<IDialogProps>) {
  const [isShowing, setIsShowing] = createSignal(props.defaultOpened$ ?? false)

  createEffect(() => {
    setIsShowing(props.defaultOpened$ ?? false)
  })

  let dialogRef!: HTMLDialogElement

  return (
    <>
      <Show when={!props.defaultOpened$}>
        <div onClick={() => setIsShowing(true)}>
          {props.children}
        </div>
      </Show>
      <Show when={isShowing()}>
        <Portal>
          <dialog 
            closedby="closerequest" 
            open={isShowing()}
            onClose={() => setIsShowing(false)}
            class={dialog__root}
            ref={dialogRef}
          >
            <props.dialogContent$ close$={() => setIsShowing(false)} />
            {void dialogRef?.focus()}
          </dialog>
        </Portal>
      </Show>
    </>
  )
}