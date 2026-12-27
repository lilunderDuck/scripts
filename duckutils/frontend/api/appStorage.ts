import { LOG_DEBUG_LABEL } from "macro-def"
// ...
import { json2none, string2none, string2string } from "./callBackend"

const storageGet = string2string("storageGet")
const storageSet = json2none<{ key: string, value: string }>("storageSet")
const storageDelete = string2none("storageDelete")

/**This provides basic utilities function for interacting with app storage, 
 * all functions are asynchronous.
 */
export const storage = {
  get$(key: string) {
    LOG_DEBUG_LABEL('api/storage', 'get:', key)
    return storageGet(key)
  },
  set$(key: string, value: string) {
    LOG_DEBUG_LABEL('api/storage', 'set:', key, '=', value)
    return storageSet({ key, value })
  },
  delete$(key: string) {
    LOG_DEBUG_LABEL('api/storage', 'delete:', key)
    return storageDelete(key)
  }
}