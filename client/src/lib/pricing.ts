// What people are told they pay. The real charge comes from the Stripe prices in
// STRIPE_PRO_PRICE_ID and STRIPE_PRO_ANNUAL_PRICE_ID, so change both together.
const MONTHLY = 5.99;
const ANNUAL = 34.99;

export const PRICING = {
  monthly: `$${MONTHLY.toFixed(2)}`,
  annual: `$${ANNUAL.toFixed(2)}`,
  annualPerMonth: `$${(ANNUAL / 12).toFixed(2)}`,
  annualSavings: `${Math.floor((1 - ANNUAL / (MONTHLY * 12)) * 100)}%`,
};
