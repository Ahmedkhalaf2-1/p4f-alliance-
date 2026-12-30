import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/site/Logo";

export const metadata: Metadata = { title: "Officer login" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="grain flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(255,107,0,0.12),transparent_60%)] p-5">
      <div className="plate brackets relative z-10 w-full max-w-sm rounded-[2px] p-8">
        <div className="mb-8 flex items-center gap-4">
          <Logo tag="P4F" className="size-14" />
          <div>
            <p className="stencil text-3xl text-text">Command</p>
            <p className="hud text-xs text-muted">Officers only</p>
          </div>
        </div>
        <Suspense fallback={<LoginForm />}>
          <LoginWithNext searchParams={searchParams} />
        </Suspense>
        <Link href="/" className="hud mt-6 block text-center text-xs text-dim hover:text-accent">
          ← Back to site
        </Link>
      </div>
    </div>
  );
}

async function LoginWithNext({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}
