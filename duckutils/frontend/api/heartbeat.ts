import { LOG_DEBUG_LABEL } from "macro-def"
import { BACKEND_URL } from "./route"

/**Start the app heartbeat, the function name is obvious to you, isn't it?
 * 
 * Nerdy explaination below:
 * 
 * ---
 * 
 * Since the app is literally a browser tab and a go server, it needs to know 
 * when the browser tab is closed.
 * 
 * Simply, it does so by spamming the backend server in a 3-second interval, 
 * then the backend can detect that the browser tab is alive. 
 * Otherwise, if you close the tab, the backend will clean itself (\*).
 * 
 * (\*) Actually, the backend side will wait a few more second to make sure you close the tab.
 * 
 * @note **Implementation note**: the code for this function doesn't use `setInterval()`.
 * 
 * Normally, `setInterval()` works, but then you go to another tab,
 * the browser do a lot of weird tricks to optimize memory usage, and that causes 
 * `setInterval()` to not... interval-ing,
 * and you know what happens if we don't yell to the server.
 * 
 * To prevent that, we can deploy a `Worker` to do some background task for us,
 * it seems like the broswer don't do the weird tricks inside a `Worker`
 * @param onAlive callback function when the server is alive.
 * @param onDead callback function when it cannot ping the backend side.
 * @returns *absolutely nothing*
 */
export function startHeartbeat(onAlive: () => void, onDead: () => void) {
  if (TOAST_DEBUG) {
    LOG_DEBUG_LABEL("heartbeat", "heartbeat is disabled on dev mode, you might have to start the server manually instead.")
    onAlive()
    return
  }

  const EMPTY_PAYLOAD = new Blob([], { type: 'application/octet-stream' })

  const heartbeat = async() => {
    try {
      await fetch(`${BACKEND_URL}/keep_pinging_me`, {
        method: "POST",
        body: EMPTY_PAYLOAD, // heartbeat requires 0-byte and 1 cable signal to send
        keepalive: true
      })
      onAlive()
    } catch (error) {
      console.error(error)
      onDead()
    }
  }

  const workerUrl = URL.createObjectURL(new Blob(
    [`setInterval(()=>postMessage(0),3000)`], 
    { type: 'application/javascript' }
  ))

  // highly specific name, even my friend can understand what this does.
  // try going to the "memory" tab and check what you have.
  // also, it does not show in deverlopment mode :)
  const worker = new Worker(workerUrl, {
    name: "I am alive please server don't detonate with the power of a small nuclear device" 
  })

  heartbeat()
  worker.onmessage = heartbeat
}