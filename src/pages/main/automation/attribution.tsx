import { ATTRIBUTION_MODEL, opts } from "@/common/enums";
import {
  API,
  Field,
  FormDialog,
  money,
  NativeSelect,
  percent,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useAct, useGet } from "@/hooks/_api";
import dayjs from "dayjs";
import { useState } from "react";

const EP = `${API}/attribution`;

/** Chiến dịch nào kéo về doanh số; cách ghi công chọn một lần cho cả năm (QT-94). */
export default function AttributionPage() {
  const [year, setYear] = useState(String(dayjs().year()));
  const url = `${EP}/report?year=${year}`;
  const { data, isLoading } = useGet<any>(url);
  const d = data?.data;
  const act = useAct([[url]]);
  const [open, setOpen] = useState(false);
  const [model, setModel] = useState("even");
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Chiến dịch, kịch bản", width: 320 },
    {
      field: "kind",
      header: "Loại",
      width: 130,
      body: (r) => (r.kind === "scenario" ? "Kịch bản" : "Chiến dịch"),
    },
    { field: "orders", header: "Số đơn góp phần", width: 140 },
    {
      field: "revenue",
      header: "Doanh số ghi công",
      width: 170,
      body: (r) => money(r.revenue),
    },
    {
      field: "share",
      header: "Tỷ trọng",
      width: 100,
      body: (r) => (d?.total ? percent((r.revenue / d.total) * 100) : "—"),
    },
  ];
  const y = dayjs().year();
  return (
    <BaseView>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <NativeSelect
          value={year}
          onChange={(v) => v && setYear(v)}
          options={[y + 1, y, y - 1, y - 2].map((x) => ({
            value: String(x),
            label: `Năm ${x}`,
          }))}
        />
        {d && (
          <span>
            Cách ghi công: <b>{ATTRIBUTION_MODEL[d.model]?.name}</b>
            {d.chosen ? "" : " (tạm tính, chưa chốt)"}
          </span>
        )}
        {d && !d.chosen && (
          <Button size="sm" onClick={() => setOpen(true)}>
            Chốt cách ghi công
          </Button>
        )}
      </div>
      <StatTiles
        items={[
          { label: "Doanh số chốt trong năm", value: money(d?.total) },
          {
            label: "Không thuộc chiến dịch nào",
            value: money(d?.unattributed),
          },
        ]}
      />
      <TableCustom<any>
        data={d?.rows ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có đơn nào từ chiến dịch"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Tính các lần khách nhận tin hoặc đến từ chiến dịch trong{" "}
        {d?.lookbackDays ?? 90} ngày trước khi chốt đơn.
      </p>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={`Chốt cách ghi công năm ${year}`}
        description="Chỉ chọn được một lần. Cả năm dùng một cách để so sánh được các chiến dịch."
        submitText="Chốt"
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: `${EP}/settings`,
            body: { year: Number(year), model },
          })
        }
      >
        <Field label="Cách ghi công">
          <NativeSelect
            value={model}
            onChange={(v) => v && setModel(v)}
            options={opts(ATTRIBUTION_MODEL)}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
