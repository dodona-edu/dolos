import { DateTime } from "luxon";

type SortingFunction<T> = (a: T, b: T) => number;

export function timestampSort<T>(
  timestampF: (a: T) => Date,
): SortingFunction<T> {
  return (a, b) =>
    DateTime.fromJSDate(timestampF(a)) < DateTime.fromJSDate(timestampF(b))
      ? -1
      : 1;
}
