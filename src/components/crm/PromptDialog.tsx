import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export interface PromptField {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea" | "checkbox";
  required?: boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
  defaultValue?: unknown;
  hint?: string;
}

/**
 * Hộp thoại nhập nhanh cho các thao tác nghiệp vụ (loại tiềm năng, chốt thua, lùi ngày chốt…).
 * Kiểm tra bắt buộc ở client; quy tắc nghiệp vụ vẫn do API kiểm tra.
 */
export function PromptDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  submitText = "Xác nhận",
  destructive,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: PromptField[];
  submitText?: string;
  destructive?: boolean;
  onSubmit: (values: Record<string, any>) => Promise<unknown> | void;
}) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(
        Object.fromEntries(
          fields.map((f) => [
            f.name,
            f.defaultValue ?? (f.type === "checkbox" ? false : ""),
          ]),
        ),
      );
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (name: string, v: unknown) =>
    setValues((p) => ({ ...p, [name]: v }));

  const submit = async () => {
    const missing = fields.find(
      (f) => f.required && (values[f.name] === "" || values[f.name] == null),
    );
    if (missing) {
      setError(`Vui lòng nhập "${missing.label}"`);
      return;
    }
    const out: Record<string, any> = {};
    for (const f of fields) {
      const v = values[f.name];
      if (v === "" || v == null) continue;
      out[f.name] = f.type === "number" ? Number(v) : v;
    }
    setBusy(true);
    try {
      await onSubmit(out);
      onOpenChange(false);
    } catch {
      /* lỗi đã hiện toast */
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {fields.map((f) => (
            <div key={f.name} className="flex flex-col gap-1.5">
              {f.type !== "checkbox" && (
                <Label htmlFor={`pd-${f.name}`}>
                  {f.label}
                  {f.required && <span className="text-destructive"> *</span>}
                </Label>
              )}
              {f.type === "select" ? (
                <select
                  id={`pd-${f.name}`}
                  className="h-9 rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  value={values[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                >
                  <option value="">{f.placeholder ?? "— Chọn —"}</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <Textarea
                  id={`pd-${f.name}`}
                  placeholder={f.placeholder}
                  value={values[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                />
              ) : f.type === "checkbox" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(values[f.name])}
                    onChange={(e) => set(f.name, e.target.checked)}
                  />
                  {f.label}
                </label>
              ) : (
                <Input
                  id={`pd-${f.name}`}
                  type={f.type}
                  placeholder={f.placeholder}
                  value={values[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                />
              )}
              {f.hint && (
                <span className="text-xs text-muted-foreground">{f.hint}</span>
              )}
            </div>
          ))}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Hủy
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={submit}
            disabled={busy}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {submitText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
