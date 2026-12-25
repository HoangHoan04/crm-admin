import { API, EmployeeSelect, Field, FormDialog } from "@/components/crm";
import { useAct, useGet } from "@/hooks/_api";
import { useState } from "react";

const LABEL: Record<string, string> = {
  customers: "Khách hàng",
  leads: "Tiềm năng",
  opportunities: "Cơ hội đang mở",
  activities: "Việc chưa làm",
  tickets: "Phiếu yêu cầu",
  teams: "Nhóm đang quản lý",
  routes: "Tuyến",
  quotations: "Báo giá đang mở",
  orders: "Đơn hàng chưa giao xong",
  contracts: "Hợp đồng còn hiệu lực",
  callItems: "Người cần gọi",
};

/** Chuyển toàn bộ việc của người nghỉ sang người khác trước khi khóa tài khoản (QT-21). */
export function HandoverDialog({
  employee,
  onClose,
}: {
  employee: { id: string; fullName: string };
  onClose: () => void;
}) {
  const url = `${API}/employees/${employee.id}/holdings`;
  const { data } = useGet<any>(url);
  const act = useAct([[url]]);
  const [to, setTo] = useState("");
  const { blocking, ...rows } = data?.data ?? {};
  const held = Object.entries(rows).filter(([, n]) => Number(n) > 0);
  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Bàn giao việc của ${employee.fullName}`}
      description="Lịch sử vẫn giữ tên người cũ; chỉ người phụ trách được đổi."
      submitText="Bàn giao"
      disabled={!to || to === employee.id || !held.length}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${API}/employees/${employee.id}/handover`,
          body: { toEmployeeId: to },
        })
      }
    >
      {held.length ? (
        held.map(([k, n]) => (
          <div key={k} className="flex justify-between border-b py-1 text-sm">
            <span>{LABEL[k] ?? k}</span>
            <b>{String(n)}</b>
          </div>
        ))
      ) : (
        <p className="text-sm">
          {data ? "Không còn việc nào, khóa tài khoản được." : "Đang tải…"}
        </p>
      )}
      {Number(blocking) > 0 && (
        <p className="text-sm text-amber-700">
          Phải bàn giao hết rồi mới khóa được tài khoản.
        </p>
      )}
      {held.length > 0 && (
        <Field label="Chuyển cho" required>
          <EmployeeSelect value={to} onChange={setTo} />
        </Field>
      )}
    </FormDialog>
  );
}
