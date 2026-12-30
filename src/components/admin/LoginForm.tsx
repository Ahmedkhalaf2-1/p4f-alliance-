"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { login, type LoginState } from "@/app/admin/auth-actions";
import { Button } from "@/components/ui/Button";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? "/admin"} />
      <label className="block">
        <span className="hud mb-2 block text-xs text-muted">Password</span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          autoFocus
          className="h-12 w-full border border-metal bg-bg px-4 text-text focus:border-accent focus:outline-none"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full" icon={<Lock className="size-4" />}>
        {pending ? "Verifying…" : "Enter command"}
      </Button>
    </form>
  );
}
