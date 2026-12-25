import { useGet } from "@/hooks/_api";
import { Input } from "@/components/ui/input";
import { Field } from "./FormBits";
import { money } from "./money";
import { API } from "./Pickers";

/** Ô đổi điểm tích lũy thành giảm giá; hiện số điểm khách đang có. */
export function RedeemField({
  customerId,
  value,
  onChange,
}: {
  customerId?: string;
  value?: number;
  onChange: (v?: number) => void;
}) {
  const { data } = useGet<any>(
    customerId ? `${API}/loyalty/balance/${customerId}` : null,
  );
  const b = data?.data ?? data;
  if (!b?.points && !value) return null;
  return (
    <Field
      label="Đổi điểm tích lũy"
      hint={`Khách có ${Number(b?.points ?? 0).toLocaleString("vi-VN")} điểm, đổi được ${money(b?.value ?? 0)}. Điểm trừ khi xác nhận đơn.`}
    >
      <Input
        type="number"
        min={0}
        max={b?.points}
        value={value ?? ""}
        onChange={(e) =>
          onChange(e.target.value === "" ? undefined : Number(e.target.value))
        }
      />
    </Field>
  );
}
