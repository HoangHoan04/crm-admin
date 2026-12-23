import { DIST_ORDER_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.DIST_ORDER;
type Line = { productId: string; qty: string; unitPrice: string };

/** Đơn nhà phân phối bán cho điểm bán (sell-out). Không tính doanh thu công ty (QT-78). */
export default function DistributorOrderPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<"" | "flagged" | "draft" | "confirmed">(
    "",
  );
  const [dist, setDist] = useState("");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: {
      flagged: quick === "flagged" || undefined,
      status: quick === "draft" || quick === "confirmed" ? quick : undefined,
      distributorId: dist || undefined,
    },
  });
  const { data: dists } = useGet<any[]>(EP.DISTRIBUTOR_OPTIONS);
  const { data: products } = useGet<any[]>(API_ENDPOINTS.PRODUCT.SELECT_BOX);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ distributorId: "", outletId: "", note: "" });
  const [lines, setLines] = useState<Line[]>([
    { productId: "", qty: "", unitPrice: "" },
  ]);
  const { data: outlets } = useGet<any[]>(
    f.distributorId ? EP.OUTLET_OPTIONS(f.distributorId) : null,
  );
  const [viewId, setViewId] = useState<string | null>(null);
  const { data: d } = useGet<any>(viewId ? EP.DETAIL(viewId) : null);
  const o = d?.data;
  const [ret, setRet] = useState<Record<string, string>>({});
  const [short, setShort] = useState<any[] | null>(null);
  const inv = [[EP.PAGINATION], viewId ? [EP.DETAIL(viewId)] : [EP.PAGINATION]];
  const act = useAct(inv, (r) => r?.data?.short && setShort(r.data.short));
  const create = useAct([[EP.PAGINATION]]);
  const valid =
    f.distributorId &&
    f.outletId &&
    lines.every((l) => l.productId && Number(l.qty) > 0);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "orderDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "distributor",
      header: "Nhà phân phối",
      width: 200,
      body: (r) => r.distributor?.name,
    },
    {
      field: "outlet",
      header: "Điểm bán",
      width: 200,
      body: (r) => r.outlet?.name,
    },
    {
      field: "employee",
      header: "Người lấy đơn",
      width: 160,
      body: (r) => r.employee?.fullName ?? "—",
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
    {
      field: "flags",
      header: "Cần xử lý",
      width: 180,
      body: (r) => (
        <span className="text-xs">
          {r.outOfTerritory && <b className="text-amber-600">Ngoài địa bàn </b>}
          {r.overStock && <b className="text-red-600">Vượt tồn</b>}
        </span>
      ),
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) => {
              setShort(null);
              setRet({});
              setViewId(r.id);
            },
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                setF({ distributorId: "", outletId: "", note: "" });
                setLines([{ productId: "", qty: "", unitPrice: "" }]);
                setOpen(true);
              }}
            >
              <Plus className="size-3.5" /> Lấy đơn
            </Button>
            <QuickFilters
              items={[
                ["", "Tất cả"],
                ["draft", "Nháp"],
                ["confirmed", "Chờ giao"],
                ["flagged", "Cần xử lý"],
              ]}
              value={quick}
              onChange={setQuick}
            />
            <NativeSelect
              value={dist}
              onChange={setDist}
              options={dists ?? []}
              placeholder="Mọi nhà phân phối"
            />
          </div>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        wide
        title="Lấy đơn tại điểm bán"
        description="Đơn này là nhà phân phối bán cho điểm bán; không tạo doanh thu công ty và không chuyển sang kế toán."
        disabled={!valid}
        submitText="Lưu đơn"
        onSubmit={() =>
          create.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              ...f,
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
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nhà phân phối" required>
            <NativeSelect
              value={f.distributorId}
              onChange={(v) => setF({ ...f, distributorId: v, outletId: "" })}
              options={dists ?? []}
            />
          </Field>
          <Field
            label="Điểm bán"
            required
            hint={
              f.distributorId && !outlets?.length
                ? "Nhà phân phối này chưa có điểm bán"
                : undefined
            }
          >
            <NativeSelect
              value={f.outletId}
              onChange={(v) => setF({ ...f, outletId: v })}
              options={outlets ?? []}
            />
          </Field>
        </div>
        {lines.map((l, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="flex-1">
              <Field label={`Hàng ${i + 1}`}>
                <NativeSelect
                  value={l.productId}
                  onChange={(v) =>
                    setLines(
                      lines.map((x, j) =>
                        j === i ? { ...x, productId: v } : x,
                      ),
                    )
                  }
                  options={(products ?? []).map((p: any) => ({
                    label: p.label,
                    value: p.value,
                  }))}
                />
              </Field>
            </div>
            <Field label="SL">
              <Input
                className="w-24"
                type="number"
                value={l.qty}
                onChange={(e) =>
                  setLines(
                    lines.map((x, j) =>
                      j === i ? { ...x, qty: e.target.value } : x,
                    ),
                  )
                }
              />
            </Field>
            <Field label="Giá NPP bán">
              <Input
                className="w-32"
                type="number"
                value={l.unitPrice}
                onChange={(e) =>
                  setLines(
                    lines.map((x, j) =>
                      j === i ? { ...x, unitPrice: e.target.value } : x,
                    ),
                  )
                }
              />
            </Field>
            <Button
              size="icon"
              variant="ghost"
              disabled={lines.length === 1}
              onClick={() => setLines(lines.filter((_, j) => j !== i))}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={() =>
            setLines([...lines, { productId: "", qty: "", unitPrice: "" }])
          }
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
        title={o ? `Đơn ${o.code}` : "Đơn"}
        wide
      >
        {o && (
          <>
            <div className="text-sm text-muted-foreground">
              {o.distributor?.name} → {o.outlet?.name} · {dmy(o.orderDate)} ·{" "}
              {o.employee?.fullName ?? "—"} ·{" "}
              <CrmTag items={DIST_ORDER_STATUS} code={o.status} />
            </div>
            {o.outOfTerritory && (
              <div className="rounded-md bg-amber-50 p-2 text-sm text-amber-800">
                Điểm bán không thuộc nhà phân phối này tại ngày đơn (QT-80):
                kiểm tra trước khi giao.
              </div>
            )}
            {(short?.length || o.overStock) && (
              <div className="rounded-md bg-red-50 p-2 text-sm text-red-700">
                Vượt tồn nhà phân phối
                {short?.length
                  ? `: ${short.map((s) => `${s.product} cần ${s.need}, còn ${s.available}`).join("; ")}`
                  : ""}
                .
              </div>
            )}
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th>Hàng</th>
                  <th className="text-right">SL</th>
                  <th className="text-right">Đã trả</th>
                  <th className="text-right">Đơn giá</th>
                  <th className="text-right">Thành tiền</th>
                  {o.status === "delivered" && (
                    <th className="text-right">Điểm bán trả</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {o.lines.map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1">{l.product?.name}</td>
                    <td className="text-right">{Number(l.qty)}</td>
                    <td className="text-right">{Number(l.returnedQty)}</td>
                    <td className="text-right">{money(l.unitPrice)}</td>
                    <td className="text-right">{money(l.amount)}</td>
                    {o.status === "delivered" && (
                      <td className="text-right">
                        <Input
                          className="ml-auto h-7 w-20"
                          type="number"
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
            <div className="flex flex-wrap gap-2 border-t pt-3">
              {o.status === "draft" && (
                <Button
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.ACTION(o.id, "confirm"),
                    })
                  }
                >
                  Xác nhận (kiểm tồn)
                </Button>
              )}
              {o.status === "confirmed" && (
                <Button
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.ACTION(o.id, "deliver"),
                    })
                  }
                >
                  Nhà phân phối đã giao
                </Button>
              )}
              {o.status === "delivered" && (
                <Button
                  variant="outline"
                  disabled={!Object.values(ret).some((v) => Number(v) > 0)}
                  onClick={() =>
                    act
                      .mutate({
                        method: "post",
                        url: EP.ACTION(o.id, "return"),
                        body: {
                          lines: Object.entries(ret)
                            .filter(([, v]) => Number(v) > 0)
                            .map(([lineId, v]) => ({ lineId, qty: Number(v) })),
                        },
                      })
                      .then(() => setRet({}))
                  }
                >
                  Ghi hàng điểm bán trả
                </Button>
              )}
              {["draft", "confirmed"].includes(o.status) && (
                <Button
                  variant="outline"
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.ACTION(o.id, "cancel"),
                    })
                  }
                >
                  Hủy đơn
                </Button>
              )}
            </div>
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
