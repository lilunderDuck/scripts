import { defineMacro, type Macro } from "vite-plugin-macro"

// console method that we will mess with
type ConsoleType = "log" | "warn" | "error" | "debug"

const CONSOLE_MAPPING = {
  log: "#89dceb",
  warn: "#f9e2af",
  error: "#f38ba8",
  debug: "#b4befe"
} as const satisfies Record<ConsoleType, string>

function makeSureToScreamToCatchMyAttention(
  macroName: string, 
  withCustomLabel: boolean = false
) {
  return [
    "YOU USE THIS DEBUG MACRO INCORRECTLY!!!",
    `${macroName}() expected to have ${withCustomLabel ? '2 arguments' : '1 argument'}.`,
    "Don't put something that run some kind of side-effects into this macro, because it will strip everything on production mode!"
  ]
}

function formatLabel<const T extends string>(bgColor: T) {
  return `padding-inline: 5px; padding-block: 1px; border-radius: 6px; background-color: ${bgColor}; color: #11111b; font-weight:bold` as const
}

function debugLogMacroHandler(
  macroName: string,
  consoleMethod: ConsoleType,
  labelName: string,
  withCustomLabel: boolean = false
): (debugMode: boolean) => Macro {
  const sick = withCustomLabel ? 
    "(label: string, ...something: any[]): void" : 
    "(...something: any[]): void"
  // ...

  return (debugMode: boolean) => defineMacro(macroName)
    .withSignature(sick)
		.withHandler(({ path }, { template, types }) => {
      if (!debugMode) {
        path.remove()
        return
      }

      const args = path.node.arguments
      if (args.length === 0) throw new SyntaxError("YOU USE THIS DEBUG MACRO INCORRECTLY!!!!!!!!")

      const mapped = CONSOLE_MAPPING[consoleMethod]
      const RESET_ALL_STYLE = types.stringLiteral("")

      if (withCustomLabel) {
        const [label, ...others] = args

        if (label.type !== "StringLiteral") throw "stop"

        path.replaceWith(
          template.statement.ast`
            console.${types.identifier(consoleMethod)}(
              ${types.stringLiteral(`%c${labelName}%c %c${label.value}%c`)},
              ${types.stringLiteral(formatLabel(mapped))}, 
              ${RESET_ALL_STYLE},
              ${types.stringLiteral(formatLabel("#f5c2e7"))}, 
              ${RESET_ALL_STYLE},
              ${others}
            )
          `
        )
      } else {
        path.replaceWith(
          template.statement.ast`
            console.${types.identifier(consoleMethod)}(
              ${types.stringLiteral(`%c${labelName}%c`)},
              ${types.stringLiteral(formatLabel(mapped))},
              ${RESET_ALL_STYLE},
              ${args}
            )
          `
        )
      }
    })
  // ...
}

export const debugLog = debugLogMacroHandler(
  'LOG_DEBUG',
  "debug",
  "debug",
)

export const infoLog = debugLogMacroHandler(
  'LOG_INFO',
  "log",
  "info",
)

export const warnLog = debugLogMacroHandler(
  'LOG_WARN',
  "warn",
  "warn",
)

export const errorLog = debugLogMacroHandler(
  'LOG_ERR',
  "error",
  "error",
)

export const debugLogLabel = debugLogMacroHandler(
  'LOG_DEBUG_LABEL',
  "debug",
  "debug",
  true
)

export const infoLogLabel = debugLogMacroHandler(
  'LOG_INFO_LABEL',
  "log",
  "info",
  true
)

export const warnLogLabel = debugLogMacroHandler(
  'LOG_WARN_LABEL',
  "warn",
  "warn",
  true
)

export const errorLogLabel = debugLogMacroHandler(
  'LOG_ERR_LABEL',
  "error",
  "error",
  true
)