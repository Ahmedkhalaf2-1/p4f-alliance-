"use client";

import { useActionState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { createAnnouncement, type FormState } from "@/app/admin/content-actions";
import { Button } from "@/components/ui/Button";
import { Field, TextArea } from "./fields";

export function AnnouncementForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createAnnouncement, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="plate space-y-4 rounded-[2px] p-5 sm:p-6">
      <p className="hud text-xs text-accent">New announcement</p>
      <Field label="Title" name="title" required />
      <TextArea label="Message" name="body" rows={5} required hint="Blank line = new paragraph." />
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="pinned" className="size-4 accent-[#00e5e0]" /> Pin to top
      </label>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending} icon={<Plus className="size-4" />}>
          {pending ? "Posting…" : "Post"}
        </Button>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        {state.ok && <p className="text-sm text-ok">{state.message}</p>}
      </div>
    </form>
  );
}
