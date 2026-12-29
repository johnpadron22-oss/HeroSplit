import { expect, it } from "vitest";
import { readSignInReturn } from "../../client/src/lib/iosApp";

it.each([
  ["com.herosplit.app://auth?code=abc-123", { code: "abc-123" }],
  ["com.herosplit.app://auth/?code=abc-123#", { code: "abc-123" }],
  ["com.herosplit.app://auth?error=access_denied&error_code=otp_expired", { failed: true }],
  ["com.herosplit.app://auth#error_code=otp_expired", { failed: true }],
  ["com.herosplit.app://auth", null],
  ["com.herosplit.app://authentic?code=abc", null],
  ["com.herosplit.app://other?code=abc", null],
  ["https://example.com/?code=abc", null],
])("reads %s", (url, expected) => {
  expect(readSignInReturn(url)).toEqual(expected);
});
