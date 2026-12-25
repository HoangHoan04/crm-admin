import { DIST_ORDER_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  today,
} from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PORTAL } from "./_tabs";

const EP = `${PORTAL}/sell-out`;
type Line = { productId: string; qty: string; unitPrice: string };
const L0: Line = { productId: "", qty: "", unitPrice: "" };

export default function SellOutTab() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const q = usePaged<any>(`${EP}/pagination`, { ...page, where: {} });
  const { data: outlets } = useGet<any>(`${PORTAL}/outlets`);
  const { data: catalog } = useGet<any>(`${PORTAL}/catalog`);
  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [f, setF] = useState({ outletId: "", orderDate: today(), note: "" });
  const [lines, setLines] = useState<Line[]>([L0]);
  const [viewId, setViewId] = useState<string | null>(null);
  const { data: dv } = useGet<any>(viewId ? `${EP}/${viewId}` : null);
  const o = dv?.data;
  const [ret, setRet] = useState<Record<string, string>>({});
  const act = useAct([
    [`${EP}/pagination`],
    [`${PORTAL}/catalog`],
    ...(viewId ? [[`${EP}/${viewId}`]] : []),
  ]);
  const goods: any[] = catalog?.data ?? [];
  const setLine = (i: number, p: Partial<Line>) =>
    setLines(lines.map((l, k) => (k === i ? { ...l, ...p } : l)));
  const total = lines.reduce(
    (s, l) => s + Number(l.qty || 0) * Number(l.unitPrice || 0),
    0,
  );
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Đơn", width: 130 },
    {
      field: "orderDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "outlet",
      header: "Điểm bán",
      width: 220,
      body: (r) => r.outlet?.name,
    },
    {
      field: "totalAmount",
      header: "Giá trị",
      width: 140,
      body: (r) => money(r.totalAmount),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={DIST_ORDER_STATUS} code={r.status} />,
    },
  ];
  const go = (a: string) =>
    act.mutate({ method: "put", url: `${EP}/${viewId}/${a}` });
  return (
    <>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có đơn bán ra"
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) => {
              setRet({});
              setViewId(r.id);
            },
          },
        ]}
        toolbar={
          <Button
            size="sm"
            onClick={() => {
              // Một mã cho mỗi lần mở: bấm gửi lại khi mạng chập chờn không sinh hai đơn.
              setRef(crypto.randomUUID());
              setF({ outletId: "", orderDate: today(), note: "" });
              setLines([L0]);
              setOpen(true);
            }}
          >
            <Plus className="size-3.5" /> Nhập đơn bán ra
          </Button>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Đơn bán cho điểm bán"
        wide
        disabled={
          !f.outletId || !lines.every((l) => l.productId && Number(l.qty) > 0)
        }
        submitText={`Lưu đơn ${total ? money(total) : ""}`}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP,
            body: {
              clientRef: ref,
              outletId: f.outletId,
              orderDate: f.orderDate,
              note: f.note || undefined,
              lines: lines.map((l) => ({
                productId: l.productId,
                qty: Number(l.qty),
                unitPrice: Number(l.unitPrice || 0),
              })),
            },
          })
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Điểm bán" required>
            <NativeSelect
              value={f.outletId}
              onChange={(v) => setF({ ...f, outletId: v })}
              options={outlets?.data ?? []}
            />
          </Field>
          <Field label="Ngày bán">
            <Input
              type="date"
              value={f.orderDate}
              onChange={(e) => setF({ ...f, orderDate: e.target.value })}
            />
          </Field>
        </div>
        {lines.map((l, i) => {
          const p = goods.find((g) => g.id === l.productId);
          return (
            <div key={i} className="flex flex-wrap items-end gap-2">
              <div className="min-w-48 flex-1">
                <NativeSelect
                  className="w-full"
                  value={l.productId}
                  onChange={(v) => setLine(i, { productId: v })}
                  options={goods.map((g) => ({
                    value: g.id,
                    label: `${g.name} (còn ${g.stock})`,
                  }))}
                  placeholder="Chọn hàng"
                />
              </div>
              <Input
                type="number"
                className="w-24"
                placeholder={p?.uomCode ?? "Số lượng"}
                value={l.qty}
                onChange={(e) => setLine(i, { qty: e.target.value })}
              />
              <Input
                type="number"
                className="w-36"
                placeholder="Giá bán"
                value={l.unitPrice}
                onChange={(e) => setLine(i, { unitPrice: e.target.value })}
              />
              <Button
                size="icon"
                variant="ghost"
                title="Bỏ dòng"
                disabled={lines.length < 2}
                onClick={() => setLines(lines.filter((_, k) => k !== i))}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={() => setLines([...lines, L0])}
        >
          <Plus className="size-3.5" /> Thêm hàng
        </Button>
        <Field label="Ghi chú">
          <Input
            value={f.note}
            onChange={(e) => setF({ ...f, note: e.target.value })}
          />
        </Field>
      </FormDialog>
      <FormDialog
        open={!!viewId}
        onOpenChange={(v) => !v && setViewId(null)}
        title={o ? `${o.code} · ${o.outlet?.name ?? ""}` : "Đơn bán ra"}
        wide
      >
        {o && (
          <>
            <div className="flex items-center gap-2 text-sm">
              {dmy(o.orderDate)}
              <CrmTag items={DIST_ORDER_STATUS} code={o.status} />
              <b>{money(o.totalAmount)}</b>
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1">Hàng</th>
                  <th className="text-right">Số lượng</th>
                  <th className="text-right">Giá</th>
                  <th className="text-right">Đã trả</th>
                  {o.status === "delivered" && (
                    <th className="w-24 text-right">Trả thêm</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {(o.lines ?? []).map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1.5">
                      {l.product?.name ?? l.description}
                    </td>
                    <td className="text-right">{Number(l.qty)}</td>
                    <td className="text-right">{money(l.unitPrice)}</td>
                    <td className="text-right">{Number(l.returnedQty ?? 0)}</td>
                    {o.status === "delivered" && (
                      <td>
                        <Input
                          type="number"
                          className="h-8"
                          aria-label="Số trả thêm"
                          value={ret[l.id] ?? ""}
                          onChange={(e) =>
                            setRet({ ...ret, [l.id]: e.target.value })
                          }
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap justify-end gap-2">
              {["draft", "confirmed"].includes(o.status) && (
                <Button variant="outline" onClick={() => go("cancel")}>
                  Hủy đơn
                </Button>
              )}
              {o.status === "draft" && (
                <Button onClick={() => go("confirm")}>Xác nhận</Button>
              )}
              {o.status === "confirmed" && (
                <Button onClick={() => go("deliver")}>Đã giao</Button>
              )}
              {o.status === "delivered" && (
                <Button
                  disabled={!Object.values(ret).some((v) => Number(v) > 0)}
                  onClick={() =>
                    act
                      .mutate({
                        method: "post",
                        url: `${EP}/${viewId}/return`,
                        body: {
                          lines: Object.entries(ret)
                            .filter(([, v]) => Number(v) > 0)
                            .map(([lineId, v]) => ({
                              lineId,
                              qty: Number(v),
                            })),
                        },
                      })
                      .then(() => setRet({}))
                  }
                >
                  Ghi điểm bán trả hàng
                </Button>
              )}
            </div>
          </>
        )}
      </FormDialog>
    </>
  );
}
