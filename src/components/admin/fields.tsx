import { cn } from "@/components/ui/cn";

const inputCls =
  "w-full border border-metal bg-bg px-3 text-sm text-text placeholder:text-dim focus:border-accent focus:outline-none";

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  hint?: string;
  type?: string;
  className?: string;
  required?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
};

export function Field({ label, name, defaultValue, placeholder, hint, type = "text", className, required, inputMode }: FieldProps) {
  return (
    <label className={cn("block", className)}>
      <span className="hud mb-1.5 block text-[0.68rem] text-muted">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        inputMode={inputMode}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className={cn(inputCls, "h-11")}
      />
      {hint && <span className="mt-1 block text-xs text-dim">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, name, defaultValue, placeholder, hint, className, rows = 4, required }: FieldProps & { rows?: number }) {
  return (
    <label className={cn("block", className)}>
      <span className="hud mb-1.5 block text-[0.68rem] text-muted">{label}</span>
      <textarea
        name={name}
        rows={rows}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className={cn(inputCls, "py-2.5 leading-relaxed")}
      />
      {hint && <span className="mt-1 block text-xs text-dim">{hint}</span>}
    </label>
  );
}

export function Fieldset({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="plate rounded-[2px] p-5 sm:p-6">
      <legend className="hud -ml-1 bg-bg px-2 text-xs text-accent">{legend}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function AdminTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="stencil text-5xl text-text">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
    </div>
  );
}

export function Check({ label, name, defaultChecked, className }: { label: string; name: string; defaultChecked?: boolean; className?: string }) {
  return (
    <label className={cn("flex items-center gap-2.5 self-end pb-3 text-sm text-muted", className)}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-[#00e5e0]" />
      {label}
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  options,
  className,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: readonly (readonly [string, string])[];
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="hud mb-1.5 block text-[0.68rem] text-muted">{label}</span>
      <select name={name} defaultValue={defaultValue} className="h-11 w-full border border-metal bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
