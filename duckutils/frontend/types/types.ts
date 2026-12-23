import type { JSX } from "solid-js"
import type { SetStoreFunction } from "solid-js/store"

export interface IContextBridge<T> {
  context$: T
}

/**Representing all HTML tags, basically. */
export type HTMLTags = keyof HTMLElementTagNameMap

/**Short-hand for
 * ```
 * import { JSX } from "solid-js"
 * type DivProps = JSX.HTMLElementTags<Something>
 * // use somewhere...
 * ```
 * 
 * It also cutting down the need to use
 * ```
 * JSX.HTMLAttributes<T>
 * JSX.AnchorHTMLAttributes<T>
 * JSX.AudioHTMLAttributes<T>
 * JSX.ButtonHTMLAttributes<T>
 * // ... many more ...
 * ```
 * 
 * @template ElementName the html element name, example: `'div'`
 */
export type HTMLAttributes<ElementName extends HTMLTags> =
  JSX.HTMLElementTags[ElementName]
// ...

export type EventHandler<
  ElementName extends HTMLTags,
  EventName extends keyof HTMLAttributes<ElementName>
> =
  HTMLAttributes<ElementName>[EventName]
// ...

export type EventType<
  ElementName extends HTMLTags,
  EventName extends keyof HTMLAttributes<ElementName>
> =
  Parameters<
    Extract<EventHandler<ElementName, EventName>, (...args: any) => any>
  >[0];
// ...

/**Representing a reference to a DOM element, short-hand for
 * typing `HTML[ElementName]Element`.
 * @template ElementName the html element name, example: `'div'` 
 */
export type Ref<ElementName extends HTMLTags> = HTMLElementTagNameMap[ElementName]

/**A type representing any function with any amount of parameters and return anything. 
 * @param anything basically any argument
 * @returns can return anything
*/
export type AnyFunction = (...anything: any[]) => any

/**A type representing a function with no parameters and can return anything. */
export type AnyNoArgsFunction = () => any

/**A type representing an async function with any amount of parameters and can return any `Promise`. 
 * @param anything basically any argument
 * @returns can return some kind of `Promise`
 */
export type AnyAsyncFunction = (...anything: any[]) => Promise<any>

/**A type representing a async function with no arguments and can return any `Promise`. */
export type AnyNoArgsAsyncFunction = (...anything: any[]) => Promise<any>

/**A type representing any object. 
 * 
 * @note `Record<string, unknown>` is annoying to use since you have to check the props
 * everytime you use. I put `any` because I like to play with fire, don't `@me` for that.
 */
export type AnyObject = Record<string | number, any>

/**A type representing any class. */
export type AnyClass = abstract new (...args: any) => any

/**This is just presenting the return type of solid-js's 
 * [`createStore()`](https://v1.solidjs.com/reference/store-utilities/create-store) hook.
 */
export type SolidStore<T> = [T, SetStoreFunction<T>]

/**A generic interface used to represent a component that has many actions. 
 * 
 * That means if a component extends this interface, you have to handle each action type
 * of that component as well.
 * 
 * Example might be... a dropdown, context menu.
 */
export interface IActionHandler<T> {
  /**Processes a specific action.
   * @param type The action type to be handled.
   */
  action$(type: T): any
}

export type ActionHandlerFn<T> = IActionHandler<T>["action$"]