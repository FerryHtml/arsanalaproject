import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { jsonSafe, resourceData } from "@/lib/queries";
import { Options, Settings } from "@/lib/types";
import { DataManager } from "@/components/dashboard/data-manager";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { Consultations } from "@/components/dashboard/consultation";
import { Consultation } from "@/lib/types";
import { Reports } from "@/components/dashboard/reports";
export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params; const session = await getSession(); if (!session?.user) redirect("/admin/login"); if (session.user.role !== "ADMIN") redirect("/dashboard");
  if (section === "consultations") return <Consultations admin items={jsonSafe(await resourceData("consultations", session.user.id, true)) as unknown as Consultation[]} whatsapp="" />;
  if (section === "reports") return <Reports />;
  if (section === "settings") return <SettingsForm
    emailReady={Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM)}
    cloudReady={Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)}
    localUploads={process.env.NODE_ENV !== "production"}
    initial={jsonSafe(await db.appSetting.findUnique({ where: { id: "business" } })) as Settings | null} />;
  if (!["bookings", "customers", "packages", "vendors", "events", "payments", "tasks", "consultations", "portfolio", "testimonials"].includes(section)) notFound();
  const [initial, categories, events] = await Promise.all([resourceData(section, session.user.id, true), db.vendorCategory.findMany(), db.weddingEvent.findMany({ select: { id: true, coupleName: true } })]);
  return <DataManager key={section} resource={section} initial={jsonSafe(initial) as (Record<string, unknown> & { id: string })[]} options={{ packages: [], vendors: [], categories, events, settings: null } as Options} />;
}
