import { DELIVERY_STATUS, ORDER_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  PagedTable,
} from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Eye } from "lucide-react";
import { useState } from "react";
import { CUSTOMER_PORTAL } from "./_tabs";

const EP = `${CUSTOMER_PORTAL}/orders`;

export default function OrdersTab() {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${EP}/pagination`, page);
  const [open, setOpen] = useState<string | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Đơn hàng", width: 130 },
    {
      field: "orderDate",
      header: "Ngày đặt",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "expectedDeliveryDate",
      header: "Dự kiến giao",
      width: 120,
      body: (r) => dmy(r.expectedDeliveryDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      body: (r) => <OrderTag status={r.status} />,
    },
    {
      field: "deliveryStatus",
      header: "Giao hàng",
      width: 140,
      body: (r) => <CrmTag items={DELIVERY_STATUS} code={r.deliveryStatus} />,
    },
    {
      field: "grandTotal",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.grandTotal),
    },
  ];
  return (
    <>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        actions={[
          {
            key: "view",
            tooltip: "Xem đơn",
            icon: <Eye className="size-4" />,
            onClick: (r) => setOpen(r.id),
          },
        ]}
        page={page}
        onPage={setPage}
        emptyText="Chưa có đơn hàng"
      />
      {open && (
        <OrderDialog key={open} id={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

/** Với khách, đơn nháp là đơn vừa gửi; đơn tạm giữ chỉ là đang kiểm tra. */
function OrderTag({ status }: { status: string }) {
  if (status === "draft" || status === "on_hold")
    return <span className="text-sm text-amber-600">Đang chờ xác nhận</span>;
  return <CrmTag items={ORDER_STATUS} code={status} />;
}

function OrderDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const act = useAct([[`${EP}/pagination`]]);
  const o = data?.data;
  const [again, setAgain] = useState(false);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [f, setF] = useState({ date: "", address: "", note: "" });
  // Đơn có thể lặp mặt hàng (dòng tặng kèm), đặt lại thì gộp theo mặt hàng.
  const goods: any[] = [
    ...new Map(
      (o?.lines ?? [])
        .filter((l: any) => l.available && Number(l.unitPrice) > 0)
        .map((l: any) => [l.productId, l]),
    ).values(),
  ];
  const start = () => {
    setQty(
      Object.fromEntries(
        goods.map((g) => [g.productId, String(Number(g.qty))]),
      ),
    );
    setAgain(true);
  };
  const lines = goods
    .map((g) => ({ productId: g.productId, qty: Number(qty[g.productId]) }))
    .filter((l) => l.qty > 0);
  if (again)
    return (
      <FormDialog
        open
        onOpenChange={onClose}
        title={`Đặt lại từ đơn ${o.code}`}
        description="Giá tính theo bảng giá hiện hành. Nhân viên phụ trách sẽ xác nhận lại với bạn trước khi giao."
        submitText="Gửi đơn"
        disabled={!lines.length}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: `${EP}/${id}/reorder`,
            body: {
              lines,
              expectedDeliveryDate: f.date || undefined,
              shipToAddress: f.address.trim() || undefined,
              note: f.note.trim() || undefined,
            },
          })
        }
      >
        {goods.map((g) => (
          <div
            key={g.productId}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span>
              {g.description}{" "}
              <span className="text-xs text-muted-foreground">{g.uomCode}</span>
            </span>
            <Input
              type="number"
              min={0}
              aria-label={`Số lượng ${g.description}`}
              className="h-8 w-24 text-right"
              value={qty[g.productId] ?? ""}
              onChange={(e) =>
                setQty({ ...qty, [g.productId]: e.target.value })
              }
            />
          </div>
        ))}
        <Field label="Cần hàng ngày">
          <Input
            type="date"
            value={f.date}
            onChange={(e) => setF({ ...f, date: e.target.value })}
          />
        </Field>
        <Field label="Giao tới" hint="Bỏ trống thì giao về địa chỉ đăng ký">
          <Input
            value={f.address}
            onChange={(e) => setF({ ...f, address: e.target.value })}
          />
        </Field>
        <Field label="Ghi chú">
          <Input
            value={f.note}
            onChange={(e) => setF({ ...f, note: e.target.value })}
          />
        </Field>
      </FormDialog>
    );
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Đơn hàng ${o?.code ?? ""}`}
    >
      {o && (
        <>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <OrderTag status={o.status} />
            <CrmTag items={DELIVERY_STATUS} code={o.deliveryStatus} />
            <span>Đặt ngày {dmy(o.orderDate)}</span>
            {o.expectedDeliveryDate && (
              <span>Dự kiến giao {dmy(o.expectedDeliveryDate)}</span>
            )}
          </div>
          {o.shipToAddress && (
            <p className="text-sm">Giao tới: {o.shipToAddress}</p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="text-right text-xs text-muted-foreground">
                <tr>
                  <th className="py-1 text-left">Hàng</th>
                  <th>Đặt</th>
                  <th>Đã giao</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody className="text-right">
                {o.lines.map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1.5 text-left">
                      {l.description}{" "}
                      <span className="text-xs text-muted-foreground">
                        {l.uomCode}
                      </span>
                    </td>
                    <td>{Number(l.qty)}</td>
                    <td>{Number(l.deliveredQty)}</td>
                    <td>{money(l.unitPrice)}</td>
                    <td>{money(l.netAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-right text-sm">
            <div>Thuế: {money(o.taxAmount)}</div>
            <div className="font-semibold">
              Tổng tiền: {money(o.grandTotal)}
            </div>
          </div>
          {goods.length > 0 && (
            <Button className="self-end" onClick={start}>
              Đặt lại
            </Button>
          )}
        </>
      )}
    </FormDialog>
  );
}
