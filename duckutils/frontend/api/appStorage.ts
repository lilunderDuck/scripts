import { LOG_DEBUG_LABEL, LOG_ERR_LABEL } from "macro-def"
// ...
import { json2none, string2none, string2string } from "./callBackend"
import type { AnyObject } from "../types"

const storageGet = string2string("storageGet")
const storageSet = json2none<{ key: string, value: string }>("storageSet")
const storageDelete = string2none("storageDelete")

function getSomething(key: string) {
  LOG_DEBUG_LABEL('api/storage', 'get:', key)
  return storageGet(key)
}

/**This provides basic utilities function for interacting with app storage, 
 * all functions are asynchronous.
 */
export const storage = {
  get$(key: string) {
    return getSomething(key)
  },
  async getJSON$<T extends AnyObject | null | undefined>(key: string) {
    const data = await getSomething(key)
    if (TOAST_DEBUG) {
      try {
        return JSON.parse(data) as T
      } catch(error) {
        LOG_ERR_LABEL('api/storage', 'failed to parse data as JSON:', error, "\nData attempted to parse:", key)
        throw "stop"
      }
    }

    return JSON.parse(data) as T
  },
  set$(key: string, value: any) {
    LOG_DEBUG_LABEL('api/storage', 'set:', key, '=', value)
    return storageSet({ key, value: JSON.stringify(value) })
  },
  delete$(key: string) {
    LOG_DEBUG_LABEL('api/storage', 'delete:', key)
    return storageDelete(key)
  }
}