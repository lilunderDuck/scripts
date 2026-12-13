export type BaseOnChangeHandler<T extends any> = {
  onChange$(value: T): any
}