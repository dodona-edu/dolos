/**
 * Checks if a value is in the histogram bin from `x0` to `x1`.
 * A bin includes its lower edge and excludes its upper edge. The last bin, which ends at 1, also includes 1.
 */
export function isInBin(value: number, x0: number, x1: number): boolean {
  return x0 <= value && (value < x1 || (x1 === 1 && value === 1));
}
