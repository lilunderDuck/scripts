declare module 'macro-def' {
  /* Generate a random string */
  export function RANDOM_STRING(length: number): string
  /* Generate a random number within bound */
  export function RANDOM_NUMBER(bound: number): number
  export function LOG_INFO(...something: any[]): void
  export function LOG_WARN(...something: any[]): void
  export function LOG_ERR(...something: any[]): void
  export function LOG_DEBUG(...something: any[]): void
  export function LOG_INFO_LABEL(label: string, ...something: any[]): void
  export function LOG_WARN_LABEL(label: string, ...something: any[]): void
  export function LOG_ERR_LABEL(label: string, ...something: any[]): void
  export function LOG_DEBUG_LABEL(label: string, ...something: any[]): void
}