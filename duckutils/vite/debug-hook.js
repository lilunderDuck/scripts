// @ts-check - scream when you can

if (!window) {
  throw new Error("wrong place to inject bud")
}

const originalFetch = window.fetch

/**@type Record<string, string> */
const METHOD_COLOR_REGISTRY = {
  GET: "#a6e3a1",
  POST: "#89dceb",
  PATCH: "#fab387",
  DELETE: "#f38ba8",
}

/**In case someone confused why there's a bunch of `""` */
const CONSOLE_CLEAR_ALL_COLOR = ""

/**Do I need to explain what this does?
 * @param {RequestInfo | URL} input basically the url you want to fetch, 
 * matched with `fetch()` first argument.
 * @param {RequestInit | undefined} request options for the request,
 * matched with `fetch()` second argument.
 * @param {boolean} sendRequestIndicator this is just to print `-->` (responded) and
 * `<--` (sent). I don't know how to name this parameter.
 * @param {any[]} others put any additional things to print with this.
 * @returns *nothing*.
 */
function printRequest(input, request, sendRequestIndicator, ...others) {
  const indicator = `%c${sendRequestIndicator ? "<--" : "-->"}%c`
  const requestMethod = request?.method?.toUpperCase() ?? "GET"
  if (!METHOD_COLOR_REGISTRY[requestMethod]) {
    throw new Error("missing color for request method: " + requestMethod)
  }
  
  const formattedRequestMethod = `%c${requestMethod}%c`
  
  console.log(
    `${indicator} ${formattedRequestMethod} ${input}`,
    // indicator
    "color: #9aa0a6",
    CONSOLE_CLEAR_ALL_COLOR,
    // request method
    `padding-inline: 5px; padding-block: 1px; border-radius: 6px; background-color:${METHOD_COLOR_REGISTRY[requestMethod]}; color: #11111b; font-weight:bold`,
    CONSOLE_CLEAR_ALL_COLOR,
    ...others
  )
}

const CONSOLE_LABEL_EMPTY = ''

/**
 * @template {keyof window['console']} T
 * @param {T} consoleLogType 
 * @param {string} logLabel 
 * @param {string} logLabelColor 
 * @param {string} customLabel 
 * @param {string} customLabelColor 
 * @param {any[]} others 
 */
function printToConsole(consoleLogType, logLabel, logLabelColor, customLabel, customLabelColor, ...others) {
  if (!console[consoleLogType]) {
    throw new Error("invalid console log type: " + consoleLogType)
  }

  if (customLabel !== CONSOLE_LABEL_EMPTY) {
    // @ts-ignore
    console[consoleLogType](
      `%c${logLabel}%c %c${customLabel}%c`,
      `padding-inline: 5px; padding-block: 1px; border-radius: 6px; background-color: ${logLabelColor}; color: #11111b; font-weight:bold`,
      CONSOLE_CLEAR_ALL_COLOR,
      `padding-inline: 5px; padding-block: 1px; border-radius: 6px; background-color: ${customLabelColor}; color: #11111b; font-weight:bold`,
      CONSOLE_CLEAR_ALL_COLOR,
      ...others
    )
    return
  }

  // @ts-ignore
  console[consoleLogType](
    `%c${logLabel}%c`,
    `padding-inline: 5px; padding-block: 1px; border-radius: 6px; background-color: ${logLabelColor}; color: #11111b; font-weight:bold`,
    CONSOLE_CLEAR_ALL_COLOR,
    ...others
  )
}

// monke patching begin here, all black magic will be applied after this section

window.fetch = async(input, request) => {
  printRequest(input, request, true)
  
  /**@type Response | undefined */
  let fetchResult
  try {
    fetchResult = await originalFetch(input, request)
  } catch(error) {
    printRequest(input, request, false, "\n", error)
    throw error
  } finally {
    // extra safely here, rethrowing doesn't stop immediately
    if (fetchResult) {
      printRequest(input, request, false, "-", fetchResult.status, fetchResult.statusText)
    }
  }

  return fetchResult
}

window.debugInfo = (...something) => printToConsole('log', 'info', '#89dceb', '', '', ...something)
window.debugWarn = (...something) => printToConsole('warn', 'warn', '#f9e2af', '', '', ...something)
window.debugError = (...something) => printToConsole('error', 'error', '#f38ba8', '', '', ...something)
window.debugInfoLabel = (label, ...something) => 
  printToConsole('log', 'info', '#89dceb', label, '#f5c2e7', ...something)
window.debugWarnLabel = (label, ...something) => 
  printToConsole('warn', 'warn', '#f9e2af', label, '#f5c2e7', ...something)
window.debugErrorLabel = (label, ...something) => 
  printToConsole('error', 'error', '#f38ba8', label, '#f5c2e7', ...something)