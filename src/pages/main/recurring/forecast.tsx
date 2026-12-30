import { ROUTES } from "@/common/constants";
import {
  API,
  dmy,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  QuickFilters,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Settings2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const LIST = `${API}/purchase-forecasts/pagination`;
const CFG = `${API}/purchase-forecast-settings`;
const CUSTOMER =
  ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path;
const CONFIDENCE: Record<string, string> = {
  high: "Mua đều",
  medium: "Khá đều",
  low: "Thất thường",
};

function Config({ onClose }: { onClose: () => void }) {
  const { data } = useGet<any>(CFG);
  const [edit, setEdit] = useState<any>(null);
  const act = useAct([[CFG], [LIST]]);
  const c = edit ?? data?.data;
  if (!c) return null;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Nhắc gọi khách mua lại"
      description="Dự đoán được tính lại lúc 2 giờ mỗi đêm từ các lần mua trong 24 tháng."
      onSubmit={() =>
        act.mutate({
          method: "put",
          url: CFG,
          body: { createTasks: c.createTasks, leadDays: Number(c.leadDays) },
        })
      }
    >
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={c.createTasks}
          onChange={(e) => setEdit({ ...c, createTasks: e.target.checked })}
        />
        Tự giao việc gọi cho người phụ trách khách
      </label>
      <Field
        label="Gọi trước ngày dự đoán (ngày)"
        hint="Khách mua thất thường, đang có đơn chưa giao, hoặc đã có đơn định kỳ thì không nhắc."
      >
        <Input
          type="number"
          min={0}
          max={30}
          value={c.leadDays}
          onChange={(e) => setEdit({ ...c, leadDays: e.target.value })}
        />
      </Field>
      <div>
        <Button
          size="sm"
          variant="outline"
          disabled={act.isLoading}
          onClick={() =>
            void act
              .mutate({ method: "post", url: `${CFG}/run`, timeout: 120000 })
              .catch(() => undefined)
          }
        >
          Tính lại ngay
        </Button>
      </div>
    </FormDialog>
  );
}

/** Dự đoán ngày khách mua lại (K-16). */
export default function ForecastPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [due, setDue] = useState("all");
  const [where, setWhere] = useState<any>({});
  const q = usePaged<any>(LIST, {
    ...page,
    where: { ...where, due: due === "all" ? undefined : due },
  });
  const [cfg, setCfg] = useState(false);
  const first = () => setPage({ ...page, skip: 0 });
  const columns: TableColumn<any>[] = [
    {
      field: "nextDate",
      header: "Dự đoán mua lại",
      width: 140,
      body: (r) => (
        <span
          className={r.nextDate < today() ? "font-semibold text-red-600" : ""}
        >
          {dmy(r.nextDate)}
        </span>
      ),
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 230,
      body: (r) => (
        <Link
          className="text-primary hover:underline"
          to={CUSTOMER.replace(":id", r.customerId)}
        >
          {r.customer?.name}
        </Link>
      ),
    },
    {
      field: "product",
      header: "Mặt hàng",
      width: 230,
      body: (r) => r.product?.name,
    },
    {
      field: "usualQty",
      header: "Thường mua",
      width: 120,
      body: (r) =>
        `${Number(r.usualQty).toLocaleString("vi-VN")} ${r.product?.uomCode ?? ""}`,
    },
    {
      field: "intervalDays",
      header: "Nhịp mua",
      width: 110,
      body: (r) => `${r.intervalDays} ngày`,
    },
    {
      field: "lastDate",
      header: "Mua lần cuối",
      width: 120,
      body: (r) => dmy(r.lastDate),
    },
    {
      field: "confidence",
      header: "Độ đều",
      width: 130,
      body: (r) => `${CONFIDENCE[r.confidence]} (${r.purchases} lần)`,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có dự đoán. Cần khách mua cùng mặt hàng từ 3 lần trở lên"
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <QuickFilters
              value={due}
              onChange={(d) => {
                setDue(d);
                first();
              }}
              items={[
                ["all", "Tất cả"],
                ["overdue", "Đã quá ngày"],
                ["week", "7 ngày tới"],
                ["month", "30 ngày tới"],
              ]}
            />
            <Input
              className="w-52"
              aria-label="Tìm khách hoặc mặt hàng"
              placeholder="Tìm khách, mặt hàng"
              onChange={(e) => {
                setWhere({
                  ...where,
                  keyword: e.target.value.trim() || undefined,
                });
                first();
              }}
            />
            <NativeSelect
              value={where.confidence}
              placeholder="Mọi độ đều"
              options={Object.entries(CONFIDENCE).map(([value, label]) => ({
                value,
                label,
              }))}
              onChange={(v) => {
                setWhere({ ...where, confidence: v || undefined });
                first();
              }}
            />
            <Button variant="outline" onClick={() => setCfg(true)}>
              <Settings2 className="size-4" /> Nhắc gọi
            </Button>
          </div>
        }
      />
      {cfg && <Config onClose={() => setCfg(false)} />}
    </BaseView>
  );
}
