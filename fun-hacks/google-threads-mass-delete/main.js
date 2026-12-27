// @ts-check - yell if can

/**Sleep function to delay something, 
 * @param {number} delay sleep delay in miliseconds 
 */
const sleep = (delay) => new Promise((resolve, reject) => setTimeout(resolve, delay))

/**Click an element after the specified delay (in miliseconds of course).
 * @param {string} elementSelector the CSS selector
 * @param {number} afterDelay amount of delay in miliseconds
 * @throws `Error` if it could not grab the element
 */
const clickThis = async(elementSelector, afterDelay) => {
  /**just gonna force everything as div because I can.
   * @type {HTMLDivElement | null} don't yell at me, typescript type check
   */
  const thisElement = document.querySelector(elementSelector)
  if (!thisElement) throw new Error("failed to grab element: " + elementSelector)
  await sleep(afterDelay)
  thisElement.click()
}

/* ------------------------------------------------------------------------ */

/**The main entry point, pretended to be, at least */
const main = async() => {
  try {
    await clickThis("button[role=button].fMed7", 500)
    await clickThis("div[role=none][data-id=deleteButton] > button", 500)
    await clickThis(".rxBC3b > button:nth-child(2)", 200)
    await sleep(300)
    await main()
  } catch(error) {
    console.log("stopped deleting due to error, might be it's already deleted everything:", error)
  }
}

main()