/**
 * Checks that a parsed JSON value is an object and not an array or `null`.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Returns the value if it is a string, else `undefined`.
 */
export function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/**
 * Parses a JSON array and checks each element with `isElement`.
 *
 * @throws {Error} When the JSON is not an array or an element fails the check.
 */
export function parseJsonArray<T>(
  json: string,
  isElement: (value: unknown) => value is T,
): T[] {
  const value: unknown = JSON.parse(json);
  if (!Array.isArray(value) || !value.every(isElement)) {
    throw new Error("The JSON value is not an array of the expected type.");
  }
  return value;
}
