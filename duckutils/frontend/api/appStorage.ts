import { json2none, string2none, string2string } from "./callBackend"

const storageGet = string2string("storageGet")
const storageSet = json2none<{ key: string, value: string }>("storageSet")
const storageDelete = string2none("storageDelete")

export const APP_STORAGE = {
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