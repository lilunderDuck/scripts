import { onCleanup, onMount } from "solid-js"
import { AnyNoArgsFunction } from "../types"
import { LOG_DEBUG } from "macro-def"

export function registerGlobalShortcut(mapping: Record<string, AnyNoArgsFunction>) {
  const shortcutKeyHandler = (keyboardEvent: KeyboardEvent) => {
    const keyPressed = keyboardEvent.key.toLowerCase()
    const fn = mapping[keyPressed]
    if (!fn) return
    fn()
  }

  onMount(() => {
    LOG_DEBUG('registered global shortcut')
    document.addEventListener('keydown', shortcutKeyHandler)
  })
  
  onCleanup(() => {
    LOG_DEBUG('unregistered global shortcut')
    document.removeEventListener('keydown', shortcutKeyHandler)
  })
}