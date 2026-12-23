import { AnyObject } from "../types"
import { BACKEND_FN_ROUTE } from "./route"

export function json2json<In extends AnyObject, Out extends AnyObject>(name: string) {
  console.log("api", "REGISTERING duck_fn:" + name)

  return async (incomingData: In): Promise<Out> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }

    return response.json() as Promise<Out>
  }
}

export function none2json<Out extends AnyObject>(name: string) {
  console.log("api", "REGISTERING duck_fn:" + name)

  return async (): Promise<Out> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, { method: "POST" })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }

    return response.json() as Promise<Out>
  }
}

export function json2none<In extends AnyObject>(name: string) {
  if (TOAST_DEBUG) {
    console.log("api", "REGISTERING duck_fn:" + name)
  }

  return async (incomingData: In): Promise<void> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
  }
}

// can't use "void" as the function name, have to append "Fn" into the name
export function voidFn(name: string) {
  if (TOAST_DEBUG) {
    console.log("REGISTERING duck_fn:" + name)
  }

  return async (): Promise<void> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, { method: "POST" })
    
    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
  }
}

export function none2string(name: string) {
  console.log("api", "REGISTERING duck_fn:" + name)

  return async (): Promise<string> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, { method: "POST" })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }

    return response.json() as Promise<string>
  }
}

export function string2none(name: string) {
  if (TOAST_DEBUG) {
    console.log("api", "REGISTERING duck_fn:" + name)
  }

  return async (incomingData: string): Promise<void> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
  }
}

export function string2string(name: string) {
  console.log("api", "REGISTERING duck_fn:" + name)

  return async (incomingData: string): Promise<string> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(BACKEND_FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })

    if (TOAST_DEBUG) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }

    return response.json() as Promise<string>
  }
}