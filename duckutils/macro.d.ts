declare module 'macro-def' {
  /* Generate a random string */
  export function RANDOM_STRING(length: number): string
  /* Generate a random number within bound */
  export function RANDOM_NUMBER(bound: number): number
  /* Logs a message into the console only in deverlopment mode. */
  export function DEBUG_INFO(...something: any[]): void
  /* Logs a warning into the console only in deverlopment mode. */
  export function DEBUG_WARN(...something: any[]): void
  /* Logs an error message into the console only in deverlopment mode. */
  export function DEBUG_ERR(...something: any[]): void
}