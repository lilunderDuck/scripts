const FN_ROUTE = "http://localhost:34542/teleporter/"

export function register<In, Out>(name: string) {
  if (import.meta.env.DEV) {
    console.log("api", "REGISTERING duck_fn:" + name)
  }
  return async(incomingData: In): Promise<Out> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })
    if (import.meta.env.DEV) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
    return response.json() as Out
  } 
}

export function registerProducer<Out>(name: string) {
  if (import.meta.env.DEV) {
    console.log("api", "REGISTERING duck_fn:" + name)
  }
  return async(): Promise<Out> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(FN_ROUTE + name, { method: "POST" })
    if (import.meta.env.DEV) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
    return response.json() as Out
  } 
}

export function registerConsumer<In>(name: string) {
  if (import.meta.env.DEV) {
    console.log("api", "REGISTERING duck_fn:" + name)
  }
  return async(incomingData: In): Promise<void> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(FN_ROUTE + name, {
      method: "POST",
      body: JSON.stringify(incomingData)
    })

    if (import.meta.env.DEV) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
  } 
}

export function registerAction(name: string) {
  if (import.meta.env.DEV) {
    console.log("REGISTERING duck_fn:" + name)
  }
  return async(): Promise<void> => {
    console.log("api", "dispatch:", name)
    const response = await fetch(FN_ROUTE + name, { method: "POST" })
    if (import.meta.env.DEV) {
      if (response.status >= 400) {
        throw new Error(await response.text())
      }
    }
  } 
}