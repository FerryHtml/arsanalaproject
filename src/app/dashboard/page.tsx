import { auth } from "@/auth";
import { dashboardData } from "@/lib/queries";
import { DashboardData } from "@/lib/types";
import { CustomerOverview } from "@/components/dashboard/overview";
export default async function DashboardPage() { const session = await auth(); const data = await dashboardData(session!.user.id, false); return <CustomerOverview data={data as unknown as DashboardData} name={session!.user.name || "Anda"} />; }
