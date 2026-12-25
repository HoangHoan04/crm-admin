import {
  API,
  dmy,
  Field,
  FormDialog,
  money,
  PagedTable,
  percent,
  thisMonth,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Edit, Lock, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";

const EP = `${API}/distributor-bonuses`;
const ORDERS = API_ENDPOINTS.DIST_ORDER.PAGINATION;

function ReportTab() {
  const [period, setPeriod] = useState(thisMonth());
  const { data, isLoading } = useGet<any>(period ? `${EP}/${period}` : null);
  const act = useAct([[`${EP}/${period}`]]);
  const [ask, setAsk] = useState(false);
  const d = data?.data;
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 120 },
    { field: "name", header: "Nhà phân phối", width: 260 },
    {
      field: "totalSellOut",
      header: "Bán ra khai báo",
      width: 160,
      body: (r) => money(r.totalSellOut),
    },
    {
      field: "verifiedSellOut",
      header: "Đã kiểm chứng",
      width: 160,
      body: (r) => money(r.verifiedSellOut),
    },
    {
      field: "ratePercent",
      header: "Mức thưởng",
      width: 110,
      body: (r) => percent(r.ratePercent),
    },
    {
      field: "amount",
      header: "Tiền thưởng",
      width: 150,
      body: (r) => <b>{money(r.amount)}</b>,
    },
  ];
  return (
    <div className="p-3">
      <TableCustom<any>
        data={d?.rows ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Tháng này chưa có đơn bán ra"
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Input
                type="month"
                aria-label="Tháng"
                className="h-8 w-44"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              />
              {d?.locked ? (
                <b className="text-emerald-700">Đã chốt</b>
              ) : (
                <Button
                  size="sm"
                  disabled={!d?.rows?.length}
                  onClick={() => setAsk(true)}
                >
                  <Lock className="size-3.5" /> Chốt thưởng
                </Button>
              )}
              <span className="text-xs text-muted-foreground">
                Chỉ đơn đã kiểm chứng mới được tính thưởng.
              </span>
            </div>
          ),
        }}
      />
      <FormDialog
        open={ask}
        onOpenChange={setAsk}
        title={`Chốt thưởng tháng ${period}`}
        submitText="Chốt"
        onSubmit={() =>
          act.mutate({ method: "post", url: `${EP}/${period}/lock` })
        }
      >
        <p className="text-sm">
          Sau khi chốt, số thưởng không đổi nữa dù có đơn kiểm chứng thêm.
        </p>
      </FormDialog>
    </div>
  );
}

function VerifyTab() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [sel, setSel] = useState<string[]>([]);
  const q = usePaged<any>(ORDERS, {
    ...page,
    where: { unverified: true, status: "delivered" },
  });
  const act = useAct([[ORDERS], [EP]]);
  const columns: TableColumn<any>[] = [
    {
      field: "pick",
      header: "Chọn",
      width: 70,
      body: (r) => (
        <input
          type="checkbox"
          aria-label={`Chọn ${r.code}`}
          checked={sel.includes(r.id)}
          onChange={(e) =>
            setSel(
              e.target.checked ? [...sel, r.id] : sel.filter((x) => x !== r.id),
            )
          }
        />
      ),
    },
    { field: "code", header: "Đơn", width: 130 },
    {
      field: "orderDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "distributor",
      header: "Nhà phân phối",
      width: 220,
      body: (r) => r.distributor?.name,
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
  ];
  return (
    <div className="p-3">
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={(p) => {
          setSel([]);
          setPage(p);
        }}
        emptyText="Không còn đơn chờ kiểm chứng"
        toolbar={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              disabled={!sel.length}
              onClick={() =>
                act
                  .mutate({
                    method: "post",
                    url: `${EP}/verify`,
                    body: { ids: sel },
                  })
                  .then(() => setSel([]))
              }
            >
              <ShieldCheck className="size-3.5" /> Xác nhận {sel.length} đơn có
              thật
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSel(q.data.map((r) => r.id))}
            >
              Chọn cả trang
            </Button>
          </div>
        }
      />
    </div>
  );
}

const S0 = {
  id: "",
  name: "",
  minSellOut: "",
  ratePercent: "",
  effectiveFrom: today(),
  effectiveTo: "",
};
function SchemeTab() {
  const { data, isLoading } = useGet<any>(`${EP}/schemes`);
  const act = useAct([[`${EP}/schemes`]]);
  const [f, setF] = useState<typeof S0 | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Chính sách", width: 240 },
    {
      field: "minSellOut",
      header: "Bán ra từ",
      width: 160,
      body: (r) => money(r.minSellOut),
    },
    {
      field: "ratePercent",
      header: "Mức thưởng",
      width: 120,
      body: (r) => percent(r.ratePercent),
    },
    {
      field: "effectiveFrom",
      header: "Từ ngày",
      width: 120,
      body: (r) => dmy(r.effectiveFrom),
    },
    {
      field: "effectiveTo",
      header: "Đến ngày",
      width: 120,
      body: (r) => dmy(r.effectiveTo),
    },
  ];
  return (
    <div className="p-3">
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có chính sách thưởng"
        rowActions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Sửa",
            severity: "warning",
            onClick: (r) =>
              setF({
                id: r.id,
                name: r.name,
                minSellOut: String(Number(r.minSellOut)),
                ratePercent: String(Number(r.ratePercent)),
                effectiveFrom: r.effectiveFrom,
                effectiveTo: r.effectiveTo ?? "",
              }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button size="sm" onClick={() => setF(S0)}>
              <Plus className="size-3.5" /> Thêm bậc thưởng
            </Button>
          ),
        }}
      />
      {f && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setF(null)}
          title={f.id ? "Sửa bậc thưởng" : "Thêm bậc thưởng"}
          disabled={
            !f.name.trim() ||
            f.minSellOut === "" ||
            !Number(f.ratePercent) ||
            !f.effectiveFrom
          }
          onSubmit={() =>
            act.mutate({
              method: f.id ? "patch" : "post",
              url: `${EP}/schemes${f.id ? `/${f.id}` : ""}`,
              body: {
                name: f.name,
                minSellOut: Number(f.minSellOut),
                ratePercent: Number(f.ratePercent),
                effectiveFrom: f.effectiveFrom,
                effectiveTo: f.effectiveTo || undefined,
              },
            })
          }
        >
          <Field label="Tên" required>
            <Input
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bán ra trong tháng từ (₫)" required>
              <Input
                type="number"
                value={f.minSellOut}
                onChange={(e) => setF({ ...f, minSellOut: e.target.value })}
              />
            </Field>
            <Field label="Thưởng (%)" required>
              <Input
                type="number"
                value={f.ratePercent}
                onChange={(e) => setF({ ...f, ratePercent: e.target.value })}
              />
            </Field>
            <Field label="Từ ngày" required>
              <Input
                type="date"
                value={f.effectiveFrom}
                onChange={(e) => setF({ ...f, effectiveFrom: e.target.value })}
              />
            </Field>
            <Field label="Đến ngày">
              <Input
                type="date"
                value={f.effectiveTo}
                onChange={(e) => setF({ ...f, effectiveTo: e.target.value })}
              />
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">
            Nhà phân phối đạt nhiều bậc thì hưởng bậc cao nhất, tính trên toàn
            bộ bán ra đã kiểm chứng.
          </p>
        </FormDialog>
      )}
    </div>
  );
}

export default function DistributorBonusPage() {
  return (
    <BaseView
      tabs={[
        { key: "r", title: "Thưởng theo tháng", content: <ReportTab /> },
        { key: "v", title: "Kiểm chứng bán ra", content: <VerifyTab /> },
        { key: "s", title: "Chính sách", content: <SchemeTab /> },
      ]}
    />
  );
}
