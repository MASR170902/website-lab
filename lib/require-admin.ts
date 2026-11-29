import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminSession, type AdminRole } from "@/lib/session";
import { isSessionRevoked } from "@/lib/session-revocation";

export async function checkAdminRole(
  token: string | undefined,
  allowedRoles: readonly AdminRole[] = ["admin"],
): Promise<{ authorized: true; role: AdminRole } | { authorized: false; status: 401 | 403 }> {
  const session = await getAdminSession(token);
  if (!session.authenticated || isSessionRevoked(session.nonce)) {
    return { authorized: false, status: 401 };
  }
  if (!session.role || !allowedRoles.includes(session.role)) {
    return { authorized: false, status: 403 };
  }
  return { authorized: true, role: session.role };
}

export async function requireAdmin(
  allowedRoles: readonly AdminRole[] = ["admin"],
): Promise<{ role: AdminRole }> {
  const token = (await cookies()).get("admin_session")?.value;
  const auth = await checkAdminRole(token, allowedRoles);
  if (!auth.authorized) {
    redirect("/admin/login");
  }
  return { role: auth.role };
}

export async function requireAdminApi(
  allowedRoles: readonly AdminRole[] = ["admin"],
): Promise<{ authorized: true; role: AdminRole } | { authorized: false; status: 401 | 403 }> {
  const token = (await cookies()).get("admin_session")?.value;
  return checkAdminRole(token, allowedRoles);
}
