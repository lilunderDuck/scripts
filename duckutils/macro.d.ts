declare module 'duckutils/macro' {
  /* Generate a random string */
  export function RANDOM_STRING(length: number): string
  /* Generate a random number within bound */
  export function RANDOM_NUMBER(bound: number): number
  export function DEBUG_INFO(...something: any[]): void
  export function DEBUG_WARN(...something: any[]): void
  export function DEBUG_ERR(...something: any[]): void
  export function DEBUG(...something: any[]): void
  export function DEBUG_INFO_LABEL(label: string, ...something: any[]): void
  export function DEBUG_WARN_LABEL(label: string, ...something: any[]): void
  export function DEBUG_ERR_LABEL(label: string, ...something: any[]): void
  export function DEBUG_LABEL(label: string, ...something: any[]): void
}