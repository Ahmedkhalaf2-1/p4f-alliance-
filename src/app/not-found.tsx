import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="grain flex min-h-dvh flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(255,107,0,0.12),transparent_60%)] px-5 text-center">
      <p className="hud text-xs text-accent">Error 404 · Sector not found</p>
      <h1 className="stencil text-glow mt-4 text-[clamp(5rem,18vw,12rem)] text-text">Lost in the yard</h1>
      <p className="mt-4 max-w-md text-muted">This cell is empty. The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      <Link href="/" className={buttonClasses("primary", "lg", "mt-10")}>
        Return to base
      </Link>
    </div>
  );
}
