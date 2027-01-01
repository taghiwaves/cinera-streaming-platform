import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminConsole from "@/components/AdminConsole";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/server/admin-auth";

export const runtime = "nodejs";

export default async function AdminPage() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!isValidAdminSession(token)) redirect("/admin/login");
  return <AdminConsole />;
}
