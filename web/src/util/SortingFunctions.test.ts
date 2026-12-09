import { describe, it, expect } from "vitest";
import { timestampSort } from "./SortingFunctions";

describe("timestampSort", () => {
  const sort = timestampSort<{ t: Date }>((x) => x.t);

  it("orders earlier dates before later ones", () => {
    const early = { t: new Date("2020-01-01") };
    const late = { t: new Date("2021-01-01") };
    expect(sort(early, late)).toBe(-1);
    expect(sort(late, early)).toBe(1);
  });
});
