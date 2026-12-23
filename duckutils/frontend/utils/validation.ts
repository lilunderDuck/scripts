import * as v from 'valibot'

export function withNonEmptyString(messageIfFailed?: string) {
  return v.pipe(
    v.string("Must be a string"), 
    v.nonEmpty(messageIfFailed)
  )
}

/**Helper function to validate number-based input.
 * 
 * ---
 * 
 * @note
 * **Workaround**: I think `formisch` read the input value without caring
 * about the input type, then `valibot` comes and see that the value is not number ->
 * returns the error.
 * 
 * Might be that I should manually handle this case for myself? Or I mis-read some part of the docs, idk.
 * 
 * @param messageIfFailed (you know what this does).
 */
export function withNumberInput(messageIfFailed?: string) {
  return v.pipe(
    v.union([v.number(), v.string()]),
    v.transform((thisValue) => {
      if (typeof thisValue === "number") return thisValue
      if (thisValue.trim() === "") return Number.NaN
      return Number(thisValue)
    }),
    v.number(messageIfFailed)
  )

  // hey this hack looks not so terrible.
}

/**Helper function for validating anything score-related that between 0 and 10. 
 * @param defaultScore set the default score for the validator.
 */
export function withScoreFrom0To10(defaultScore?: number) {
  const scoreValidation = v.pipe(
    withNumberInput("Score must be a number"),
    v.minValue(0, "Score must not be less than 0"),
    v.maxValue(10, "Score must not be more than 10"),
  )

  if (defaultScore !== undefined) return v.optional(scoreValidation, defaultScore)

  return scoreValidation
}

/**Helper function to create union with const enums.
 * @note valibot have `v.enum()`, but only works with regular `enum` and not `const enum`.
 * @param enumVal an array contains all enum value you want.
 */
export function withEnumUnion<T extends string | number>(enumVal: T[]) {
  return v.union(enumVal.map(it => v.literal(it)))
}