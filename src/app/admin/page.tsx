import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardData } from "@/lib/queries";
import { DashboardData } from "@/lib/types";
import { AdminOverview } from "@/components/dashboard/overview";
export default async function AdminPage() {
  const session = await getSession();
  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  const data = await dashboardData(session.user.id, true);
  return <AdminOverview data={data as unknown as DashboardData} />;
}
