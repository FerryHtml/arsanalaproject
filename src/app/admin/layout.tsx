import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/shell";
import "../dashboard.css";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: React.ReactNode }) { const session = await getSession(); if (!session?.user) redirect("/admin/login"); if (session.user.role !== "ADMIN") redirect("/dashboard"); return <DashboardShell user={session.user} admin>{children}</DashboardShell>; }
