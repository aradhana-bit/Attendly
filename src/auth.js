import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

export const authClient = createAuthClient("https://ep-floral-shadow-bimmnshj.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth", {
  adapter: BetterAuthReactAdapter()
});
