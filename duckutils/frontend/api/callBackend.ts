import { LOG_DEBUG_LABEL } from "macro-def"
import { AnyObject } from "../types"
import { BACKEND_FN_ROUTE } from "./route"

async function apiCall(name: string, incomingData: any) {
  LOG_DEBUG_LABEL("api/fn", "call", name)
  const response = await fetch(BACKEND_FN_ROUTE + name, {
    method: "POST",
    body: typeof incomingData === "string" ? incomingData : JSON.stringify(incomingData)
  })

  if (TOAST_DEBUG) {
    if (response.status >= 400) {
      throw new Error(await response.text())
    }
  }

  return response
}

async function apiCallEmpty(name: string) {
  LOG_DEBUG_LABEL("api/fn", "call", name)
  const response = await fetch(BACKEND_FN_ROUTE + name, {
    method: "POST"
  })

  if (TOAST_DEBUG) {
    if (response.status >= 400) {
      throw new Error(await response.text())
    }
  }

  return response
}

export function json2json<In extends AnyObject, Out extends AnyObject>(name: string) {
  return async (incomingData: In): Promise<Out> => {
    const response = await apiCall(name, incomingData)
    return response.json() as Promise<Out>
  }
}

export function none2json<Out extends AnyObject>(name: string) {
  return async (): Promise<Out> => {
    const response = await apiCallEmpty(name)
    return response.json() as Promise<Out>
  }
}

export function json2none<In extends AnyObject>(name: string) {
  return async (incomingData: In): Promise<void> => {
    await apiCall(name, incomingData)
  }
}

// can't use "void" as the function name, have to append "Fn" into the name
export function voidFn(name: string) {
  return async (): Promise<void> => {
    await apiCallEmpty(name)
  }
}

export function none2string(name: string) {
  return async (): Promise<string> => {
    const response = await apiCallEmpty(name)
    return response.text() as Promise<string>
  }
}

export function string2none(name: string) {
  return async (incomingData: string): Promise<void> => {
    await apiCall(name, incomingData)
  }
}

export function string2string(name: string) {
  return async (incomingData: string): Promise<string> => {
    const response = await apiCall(name, incomingData)
    return response.text() as Promise<string>
  }
}