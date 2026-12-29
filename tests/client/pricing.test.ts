import { expect, it } from "vitest";
import { PRICING } from "../../client/src/lib/pricing";

it("shows the agreed prices and an honest discount", () => {
  expect(PRICING).toEqual({ monthly: "$5.99", annual: "$34.99", annualPerMonth: "$2.92", annualSavings: "51%" });
});
