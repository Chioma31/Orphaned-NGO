import "server-only";
import { isFinance } from "@/access";
import { getPayload } from "./payload";

/** The logged-in admin user if they may manage donations (finance or super admin), else null. */
export async function getFinanceUser(request: Request) {
  const payload = await getPayload();
  const { user } = await payload.auth({ headers: request.headers });
  return isFinance(user) ? user : null;
}
