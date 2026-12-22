import * as v from 'valibot'

export function withNonEmptyString(messageIfFailed?: string) {
  return v.pipe(
    v.string("Must be a string"), 
    v.minLength(1, messageIfFailed)
  )
}

/**Helper function for anything score-related that between 0 and 10. 
 * @param defaultScore set the default score for the validator.
 */
export function withScoreFrom0To10(defaultScore?: number) {
  const scoreValidation = v.pipe(
    v.number("Score must be a number"),
    v.minValue(0, "Score must not be less than 0"),
    v.maxValue(10, "Score must not be more than 10"),
  )

  if (defaultScore) return v.optional(scoreValidation, defaultScore)

  return scoreValidation
}

/**Helper function to create union with const enums.
 * @note valibot have `v.enum()`, but only works with regular `enum` and not `const enum`.
 * @param enumVal an array contains all enum value you want.
 */
export function withEnumUnion<T extends string | number>(enumVal: T[]) {
  return v.union(enumVal.map(it => v.literal(it)))
}