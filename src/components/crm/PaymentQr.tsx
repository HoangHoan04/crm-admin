import { useAct, useGet } from "@/hooks/_api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Field, FormDialog, NativeSelect } from "./FormBits";
import { money } from "./money";
import { API } from "./Pickers";

const QR = `${API}/invoices/qr`;

/** Mã BIN do NAPAS cấp cho các ngân hàng hay dùng; ngân hàng khác nhập tay 6 số. */
const BANKS: [string, string][] = [
  ["970436", "Vietcombank"],
  ["970415", "VietinBank"],
  ["970418", "BIDV"],
  ["970405", "Agribank"],
  ["970407", "Techcombank"],
  ["970422", "MB Bank"],
  ["970416", "ACB"],
  ["970432", "VPBank"],
  ["970423", "TPBank"],
  ["970403", "Sacombank"],
  ["970437", "HDBank"],
  ["970441", "VIB"],
  ["970443", "SHB"],
  ["970448", "OCB"],
  ["970426", "MSB"],
  ["970440", "SeABank"],
  ["970431", "Eximbank"],
  ["970449", "LPBank"],
];
const bankName = (bin: string) => BANKS.find(([b]) => b === bin)?.[1] ?? bin;

type Qr = {
  image: string;
  amount: number;
  content: string;
  bankBin: string;
  accountNo: string;
  accountName: string;
};

/** Mã VietQR để khách quét trả tiền; không hiện gì khi chưa khai tài khoản hoặc đã trả đủ. */
export function PaymentQr({
  kind,
  id,
  url,
}: {
  kind?: "invoice" | "order";
  id?: string;
  /** Đường dẫn khác trả cùng dạng, ví dụ ở cổng khách hàng. */
  url?: string;
}) {
  const { data } = useGet<{ data: Qr | null }>(url ?? `${QR}/${kind}/${id}`);
  const q = data?.data;
  if (!q) return null;
  return (
    <div className="flex items-center gap-4 rounded-md border p-3 text-sm">
      <img
        src={q.image}
        alt={`Mã VietQR ${money(q.amount)}, nội dung ${q.content}`}
        className="size-36 rounded bg-white"
      />
      <div className="flex flex-col gap-1">
        <b>Quét để chuyển khoản</b>
        <span>
          {bankName(q.bankBin)} · {q.accountNo}
        </span>
        <span>{q.accountName}</span>
        <span>
          Số tiền: <b>{money(q.amount)}</b>
        </span>
        <span>
          Nội dung: <b>{q.content}</b>
        </span>
        <a
          className="text-primary underline"
          href={q.image}
          download={`vietqr-${q.content}.png`}
        >
          Tải ảnh mã
        </a>
      </div>
    </div>
  );
}

/** Khai tài khoản nhận tiền in trên mã VietQR. */
export function QrAccountButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Tài khoản VietQR
      </Button>
      {open && <QrAccountDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function QrAccountDialog({ onClose }: { onClose: () => void }) {
  const { data, isLoading } = useGet<any>(`${QR}/account`);
  const act = useAct([[`${QR}/account`]]);
  const [edit, setEdit] = useState<Record<string, any>>({});
  const v = {
    bankBin: "",
    accountNo: "",
    accountName: "",
    autoConfirm: true,
    ...data?.data,
    ...edit,
  };
  const set = (k: string, x: unknown) => setEdit({ ...edit, [k]: x });
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Tài khoản nhận tiền trên mã VietQR"
      description="Mọi mã trên đơn hàng và hóa đơn dùng tài khoản này. Lưu xong bạn nên quét thử một mã."
      disabled={
        isLoading ||
        !/^\d{6}$/.test(v.bankBin) ||
        !/^[A-Za-z0-9]{4,19}$/.test(v.accountNo) ||
        !v.accountName.trim()
      }
      onSubmit={() =>
        act.mutate({
          method: "put",
          url: `${QR}/account`,
          body: {
            bankBin: v.bankBin,
            accountNo: v.accountNo,
            accountName: v.accountName.trim(),
            autoConfirm: v.autoConfirm,
          },
        })
      }
    >
      <Field label="Ngân hàng" required>
        <NativeSelect
          value={BANKS.some(([b]) => b === v.bankBin) ? v.bankBin : ""}
          onChange={(x) => set("bankBin", x)}
          options={BANKS.map(([value, label]) => ({ value, label }))}
          placeholder="Chọn hoặc nhập mã BIN bên dưới"
        />
      </Field>
      <Field label="Mã BIN" required hint="6 số do NAPAS cấp">
        <Input
          value={v.bankBin}
          onChange={(e) => set("bankBin", e.target.value.trim())}
        />
      </Field>
      <Field label="Số tài khoản" required>
        <Input
          value={v.accountNo}
          onChange={(e) => set("accountNo", e.target.value.trim())}
        />
      </Field>
      <Field label="Tên chủ tài khoản" required>
        <Input
          value={v.accountName}
          onChange={(e) => set("accountName", e.target.value)}
        />
      </Field>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={v.autoConfirm}
          onChange={(e) => set("autoConfirm", e.target.checked)}
        />
        <span>
          Tự lập phiếu thu khi SePay báo tiền vào ghi đúng mã của một chứng từ
          và không vượt số còn nợ. Các khoản khác vẫn chờ kế toán xác nhận.
        </span>
      </label>
    </FormDialog>
  );
}
