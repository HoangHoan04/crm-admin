import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { Field, FormDialog, NativeSelect } from "./FormBits";
import { API } from "./Pickers";
import { InfoItem } from "./InfoItem";
import { dmy, money } from "./money";

interface CustomField {
  code: string;
  label: string;
  type: string;
  required?: boolean;
  options?: ({ value: string; label: string } | string)[] | null;
  min?: number | null;
  max?: number | null;
  maxLength?: number | null;
  help?: string | null;
  isActive?: boolean;
}
type Values = Record<string, any>;

const optionsOf = (f: CustomField) =>
  (f.options ?? []).map((o) =>
    typeof o === "string" ? { value: o, label: o } : o,
  );
const nameOf = (f: CustomField, v: unknown) =>
  optionsOf(f).find((o) => o.value === v)?.label ?? String(v);

function show(f: CustomField, v: any) {
  if (v === undefined || v === null || v === "") return "—";
  if (f.type === "bool") return v ? "Có" : "Không";
  if (f.type === "money") return money(v);
  if (f.type === "date") return dmy(v);
  if (f.type === "select") return nameOf(f, v);
  if (f.type === "multiselect" && Array.isArray(v))
    return v.map((x) => nameOf(f, x)).join(", ");
  if (f.type === "url" && /^https?:\/\//i.test(v))
    return (
      <a
        href={v}
        target="_blank"
        rel="noreferrer"
        className="break-all text-primary underline"
      >
        {v}
      </a>
    );
  return String(v);
}

function FieldInput({
  f,
  value,
  onChange,
}: {
  f: CustomField;
  value: any;
  onChange: (v: any) => void;
}) {
  if (f.type === "bool")
    return (
      <NativeSelect
        value={value === undefined || value === null ? "" : String(value)}
        onChange={(v) => onChange(v === "" ? null : v === "true")}
        options={[
          { value: "true", label: "Có" },
          { value: "false", label: "Không" },
        ]}
        placeholder="Chưa chọn"
      />
    );
  if (f.type === "select")
    return (
      <NativeSelect
        value={value ?? ""}
        onChange={onChange}
        options={optionsOf(f)}
        placeholder="Chưa chọn"
      />
    );
  if (f.type === "multiselect") {
    const list: string[] = Array.isArray(value) ? value : [];
    return (
      <div className="flex flex-wrap gap-3 text-sm">
        {optionsOf(f).map((o) => (
          <label key={o.value} className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={list.includes(o.value)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...list, o.value]
                    : list.filter((x) => x !== o.value),
                )
              }
            />
            {o.label}
          </label>
        ))}
      </div>
    );
  }
  if (f.type === "textarea")
    return (
      <textarea
        className="min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm"
        maxLength={f.maxLength ?? undefined}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  const type =
    {
      number: "number",
      money: "number",
      date: "date",
      email: "email",
      phone: "tel",
      url: "url",
    }[f.type] ?? "text";
  return (
    <Input
      type={type}
      min={f.min ?? undefined}
      max={f.max ?? undefined}
      maxLength={f.maxLength ?? undefined}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** Trường tùy chỉnh khai ở Core. Chưa nối Core hoặc chưa khai trường nào thì không hiện. */
export function CustomFieldsCard({
  path,
  id,
}: {
  path: "customers" | "leads" | "opportunities";
  id: string;
}) {
  const url = `${API}/${path}/${id}/custom-fields`;
  const { data } = useGet<{ data: { fields: CustomField[]; values: Values } }>(
    url,
  );
  const act = useAct([[url]]);
  const [edit, setEdit] = useState<Values | null>(null);
  const fields = data?.data.fields ?? [];
  const values = data?.data.values ?? {};
  if (!fields.length) return null;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Thông tin thêm</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setEdit(values)}>
          <Pencil className="size-3.5" /> Sửa
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <InfoItem
            key={f.code}
            label={f.label}
            value={show(f, values[f.code])}
          />
        ))}
      </CardContent>
      {edit && (
        <FormDialog
          open
          onOpenChange={() => setEdit(null)}
          title="Thông tin thêm"
          onSubmit={() => act.mutate({ method: "put", url, body: edit })}
        >
          {fields
            .filter((f) => f.isActive !== false)
            .map((f) => (
              <Field
                key={f.code}
                label={f.label}
                required={f.required}
                hint={f.help ?? undefined}
              >
                <FieldInput
                  f={f}
                  value={edit[f.code]}
                  onChange={(v) => setEdit({ ...edit, [f.code]: v })}
                />
              </Field>
            ))}
        </FormDialog>
      )}
    </Card>
  );
}
