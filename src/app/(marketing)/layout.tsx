import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Navbar } from "@/components/marketing/nav";
import { Footer } from "@/components/marketing/footer";
import "./marketing.css";
export const dynamic = "force-dynamic";
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [session, contact] = await Promise.all([
    auth(),
    db.appSetting.findUnique({ where: { id: "business" } }),
  ]);

  return (
    <div className="marketing-shell">
      <Navbar user={session?.user} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer contact={contact} />
    </div>
  );
}
