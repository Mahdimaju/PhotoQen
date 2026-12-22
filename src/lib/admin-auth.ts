import { cookies } from "next/headers";
import { verifyAdminSessionToken } from "./signing";

export const ADMIN_COOKIE_NAME = "photoqen_admin_session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
}
