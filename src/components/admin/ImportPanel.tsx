"use client";

import { useActionState } from "react";
import { Eye, Upload } from "lucide-react";
import { importAction, type ImportState } from "@/app/admin/roster-actions";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";

const TONE = { create: "ok", update: "accent", unchanged: "steel", ambiguous: "gold", duplicate: "danger" } as const;

export function ImportPanel({ kind, example }: { kind: "members" | "rankings"; example: string }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(importAction, {});
  const changes = (state.summary?.create ?? 0) + (state.summary?.update ?? 0);
  const preview = state.rows && !state.applied;

  return (
    <div className="space-y-5">
      <form action={action} className="plate space-y-4 rounded-[2px] p-5">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="mode" value="preview" />
        <label className="block">
          <span className="hud mb-1.5 block text-[0.68rem] text-muted">Paste CSV or JSON</span>
          <textarea
            name="text"
            rows={8}
            spellCheck={false}
            placeholder={example}
            className="nick w-full border border-metal bg-bg px-3 py-2.5 font-mono text-xs font-normal text-text placeholder:text-dim focus:border-accent focus:outline-none"
          />
        </label>
        <label className="block text-sm text-muted">
          <span className="hud mb-1.5 block text-[0.68rem]">…or upload a .csv / .json file</span>
          <input type="file" name="file" accept=".csv,.json,text/csv,application/json" className="text-xs file:mr-3 file:border-0 file:bg-metal file:px-3 file:py-2 file:text-text" />
        </label>
        <Button type="submit" variant="steel" disabled={pending} icon={<Eye className="size-4" />}>
          {pending ? "Checking…" : "Preview import"}
        </Button>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      </form>

      {state.summary && (
        <div className="plate rounded-[2px] p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="hud mr-2 text-xs text-accent">{state.applied ? "Applied" : "Preview: nothing saved yet"}</p>
            {Object.entries(state.summary).map(([k, v]) => (
              <Badge key={k} tone={k === "invalid" ? "danger" : TONE[k as keyof typeof TONE] ?? "steel"}>
                {k} {v}
              </Badge>
            ))}
          </div>
          {state.message && <p className="mb-4 text-sm text-ok">{state.message}</p>}

          {state.issues && state.issues.length > 0 && (
            <ul className="mb-4 space-y-1 text-sm text-danger">
              {state.issues.map((i, n) => (
                <li key={n}>
                  Line {i.line}: {i.message}
                </li>
              ))}
            </ul>
          )}

          <div className="max-h-[28rem] overflow-auto border border-metal">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface">
                <tr className="hud text-[0.65rem] text-dim">
                  <th className="px-3 py-2">Line</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">{kind === "members" ? "Nickname" : "Alliance"}</th>
                  <th className="px-3 py-2">Details</th>
                </tr>
              </thead>
              <tbody>
                {state.rows!.map((r, i) => (
                  <tr key={i} className={cn("border-t border-metal/60", r.action === "unchanged" && "opacity-50")}>
                    <td className="px-3 py-2 tabular-nums text-dim">{r.line}</td>
                    <td className="px-3 py-2">
                      <Badge tone={TONE[r.action]}>{r.action}</Badge>
                    </td>
                    <td className="nick px-3 py-2 text-text">{r.label}</td>
                    <td className="px-3 py-2 text-xs text-muted">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {preview && (
            <form action={action} className="mt-4 flex flex-wrap items-center gap-4">
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="mode" value="apply" />
              <input type="hidden" name="text" value={state.text ?? ""} />
              <Button type="submit" disabled={pending || changes === 0} icon={<Upload className="size-4" />}>
                {pending ? "Applying…" : changes ? `Apply ${changes} change${changes === 1 ? "" : "s"}` : "Nothing to apply"}
              </Button>
              <p className="text-xs text-dim">Ambiguous, duplicate and invalid rows are skipped. Existing records are never deleted.</p>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
