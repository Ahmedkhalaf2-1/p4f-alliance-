"use client";

import { useActionState, useEffect, useRef } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import type { FormState } from "@/app/admin/content-actions";
import { FormStatus } from "./FormStatus";

/** Server-action form with pending state and inline result. `resetOnSuccess` for "add" forms. */
export function ActionForm({
  action,
  children,
  submitLabel = "Save",
  resetOnSuccess = false,
  className,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel?: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={run} className={cn("space-y-4", className)}>
      {children}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : submitLabel}
        </Button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
