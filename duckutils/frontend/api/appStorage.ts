import { json2none, string2none, string2string } from "./callBackend"

const storageGet = string2string("storageGet")
const storageSet = json2none<{ key: string, value: string }>("storageSet")
const storageDelete = string2none("storageDelete")

/**This provides basic utilities function for interacting with app storage, 
 * all functions are asynchronous.
 */
export const storage = {
  get$(key: string) {
    return storageGet(key)
  },
  set$(key: string, value: string) {
    return storageSet({ key, value })
  },
  delete$(key: string) {
    return storageDelete(key)
  }
}