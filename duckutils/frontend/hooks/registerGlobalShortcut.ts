import { onCleanup, onMount } from "solid-js"
import { AnyNoArgsFunction } from "../types"

export function registerGlobalShortcut(mapping: Record<string, AnyNoArgsFunction>) {
  const shortcutKeyHandler = (keyboardEvent: KeyboardEvent) => {
    const keyPressed = keyboardEvent.key.toLowerCase()
    const fn = mapping[keyPressed]
    if (!fn) return
    fn()
  }

  onMount(() => {
    debugInfo('registered global shortcut')
    document.addEventListener('keydown', shortcutKeyHandler)
  })
  
  onCleanup(() => {
    debugInfo('unregistered global shortcut')
    document.removeEventListener('keydown', shortcutKeyHandler)
  })
}