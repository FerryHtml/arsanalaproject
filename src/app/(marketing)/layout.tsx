import { getSession } from "@/lib/session";
import { getPublicSettings } from "@/lib/public-cache";
import { Navbar } from "@/components/marketing/nav";
import { Footer } from "@/components/marketing/footer";
import "./marketing.css";
export const dynamic = "force-dynamic";
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [session, contact] = await Promise.all([
    getSession(),
    getPublicSettings(),
  ]);

  return (
    <div className="marketing-shell">
      <Navbar user={session?.user} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer contact={contact} />
    </div>
  );
}
