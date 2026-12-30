import { Suspense } from "react";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/site/Logo";
import { logout } from "@/app/admin/auth-actions";
import { requireAdmin } from "@/lib/admin-auth";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="border-b border-metal bg-bg-2 p-4 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5">
        <div className="mb-4 flex items-center justify-between gap-3 lg:mb-8">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo tag="P4F" className="size-9" />
            <span className="stencil text-2xl text-text">Command</span>
          </Link>
          <form action={logout} className="lg:hidden">
            <button className="hud flex items-center gap-2 text-xs text-muted hover:text-accent">
              <LogOut className="size-4" /> Log out
            </button>
          </form>
        </div>
        <Suspense fallback={<div className="h-10 lg:h-72" />}>
          <AdminNav />
        </Suspense>
        <div className="mt-8 hidden space-y-2 border-t border-metal pt-5 lg:block">
          <Link href="/" target="_blank" className="hud flex items-center gap-2 text-xs text-muted hover:text-text">
            <ExternalLink className="size-4" /> View site
          </Link>
          <form action={logout}>
            <button className="hud flex items-center gap-2 text-xs text-muted hover:text-accent">
              <LogOut className="size-4" /> Log out
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <Suspense fallback={<div className="h-40 animate-pulse bg-surface" />}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
