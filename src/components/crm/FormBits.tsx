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
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState, type ReactNode } from "react";

/** Hộp thoại có nội dung tự do và nút xác nhận. */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitText = "Lưu",
  disabled,
  wide,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  onSubmit?: () => Promise<unknown> | void;
  submitText?: string;
  disabled?: boolean;
  wide?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={wide ? "sm:max-w-3xl" : "sm:max-w-lg"}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="flex max-h-[65vh] flex-col gap-3 overflow-y-auto pr-1">
          {children}
        </div>
        {onSubmit && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
            <Button
              disabled={disabled || busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSubmit();
                  onOpenChange(false);
                } catch {
                  /* lỗi đã hiện bằng thông báo */
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy && <Loader2 className="size-3.5 animate-spin" />}{" "}
              {submitText}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {required && <span className="text-red-500"> *</span>}
      </Label>
      {children}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function NativeSelect({
  value,
  onChange,
  options,
  placeholder = "Chọn",
  className = "",
}: {
  value?: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  className?: string;
}) {
  return (
    <select
      className={`h-9 rounded-md border bg-background px-2 text-sm ${className}`}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Tìm khách hàng hoặc tiềm năng theo tên/số điện thoại. */
export function SubjectPicker({
  type,
  value,
  onChange,
}: {
  type: "customer" | "lead";
  value?: { id: string; name: string } | null;
  onChange: (v: { id: string; name: string } | null) => void;
}) {
  const [kw, setKw] = useState("");
  const q = useQuery<{ id: string; name: string }[]>({
    queryKey: ["subject-picker", type, kw],
    queryFn: async () => {
      if (type === "customer") {
        const r: any[] = await rootApiService.get(
          `${API_ENDPOINTS.CUSTOMER.SELECT_BOX}${kw ? `?keyword=${encodeURIComponent(kw)}` : ""}`,
        );
        return r.slice(0, 30).map((x) => ({ id: x.value, name: x.label }));
      }
      const r: any = await rootApiService.post(`/api/admin/leads/pagination`, {
        skip: 0,
        take: 30,
        where: kw ? { keyword: kw } : {},
      });
      return (r.data ?? []).map((x: any) => ({
        id: x.id,
        name: `${x.code} - ${x.fullName}${x.companyName ? ` (${x.companyName})` : ""}`,
      }));
    },
  });
  if (value)
    return (
      <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
        <span className="font-medium">{value.name}</span>
        <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
          Đổi
        </Button>
      </div>
    );
  return (
    <div className="flex flex-col gap-1">
      <Input
        placeholder="Gõ tên, mã hoặc số điện thoại"
        value={kw}
        onChange={(e) => setKw(e.target.value)}
      />
      <div className="max-h-44 overflow-y-auto rounded-md border">
        {(q.data ?? []).map((s) => (
          <button
            key={s.id}
            type="button"
            className="block w-full px-3 py-1.5 text-left text-sm hover:bg-muted"
            onClick={() => onChange(s)}
          >
            {s.name}
          </button>
        ))}
        {!q.data?.length && (
          <div className="px-3 py-2 text-sm text-muted-foreground">
            Không tìm thấy
          </div>
        )}
      </div>
    </div>
  );
}
