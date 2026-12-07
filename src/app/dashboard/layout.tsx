import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardShell } from "@/components/dashboard/shell";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: React.ReactNode }) { const session = await auth(); if (!session?.user) redirect("/login"); if (session.user.role === "ADMIN") redirect("/admin"); return <DashboardShell user={session.user} admin={false}>{children}</DashboardShell>; }
