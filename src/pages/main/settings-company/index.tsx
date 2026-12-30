import { API, Field } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { useState } from "react";

const EP = `${API}/company-profile`;
const FIELDS = [
  ["name", "Tên công ty"],
  ["taxCode", "Mã số thuế"],
  ["address", "Địa chỉ"],
  ["phone", "Điện thoại"],
  ["email", "Email"],
  ["logoUrl", "Địa chỉ logo (https)"],
] as const;

function Form({ init }: { init: Record<string, string> }) {
  const [f, setF] = useState(init);
  const act = useAct([[EP]]);
  return (
    <form
      className="flex max-w-xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void act
          .mutate({
            method: "put",
            url: EP,
            body: Object.fromEntries(
              Object.entries(f).filter(([, v]) => v?.trim()),
            ),
          })
          .catch(() => undefined);
      }}
    >
      <p className="text-sm text-muted-foreground">
        Thông tin này hiện trên các trang gửi khách như báo giá trực tuyến.
      </p>
      {FIELDS.map(([k, label]) => (
        <Field key={k} label={label} required={k === "name"}>
          <Input
            aria-label={label}
            value={f[k] ?? ""}
            onChange={(e) => setF({ ...f, [k]: e.target.value })}
          />
        </Field>
      ))}
      <Button
        className="self-start"
        disabled={!f.name?.trim() || act.isLoading}
      >
        Lưu
      </Button>
    </form>
  );
}

/** Tên, địa chỉ, logo công ty trên trang gửi khách. */
export default function CompanyProfilePage() {
  const { data, isLoading } = useGet<any>(EP);
  return (
    <BaseView isLoading={isLoading}>
      {data && <Form init={data.data ?? {}} />}
    </BaseView>
  );
}
