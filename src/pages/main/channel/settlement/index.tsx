import { ROUTES } from "@/common/constants";
import {
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import dayjs from "dayjs";
import { Eye, Upload } from "lucide-react";
import { useMemo, useState } from "react";

const EP = API_ENDPOINTS.MP_SETTLEMENT;
const R = ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SETTLEMENT;

/** Dòng: mã đơn, giá trị bán, phí sàn, phí vận chuyển, phí khác, tiền nhận — cách nhau bằng dấu phẩy hoặc tab. */
function parseLines(text: string) {
  return text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(/[\t,;]/).map((x) => x.trim()))
    .filter((c) => c[0] && !/^m[aã]/i.test(c[0]))
    .map((c) => ({
      platformOrderNo: c[0],
      saleAmount: Number(c[1] || 0),
      platformFee: Number(c[2] || 0),
      shippingFee: Number(c[3] || 0),
      otherFee: Number(c[4] || 0),
      netAmount: Number(c[5] || 0),
    }));
}

export default function SettlementListPage() {
  const router = useRouter();
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: {},
  });
  const { data: shops } = useGet<{ data: any[] }>(API_ENDPOINTS.MP_SHOP.ROOT);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    shopId: "",
    settlementNo: "",
    periodFrom: dayjs().startOf("month").format("YYYY-MM-DD"),
    periodTo: dayjs().format("YYYY-MM-DD"),
    paidAt: "",
    text: "",
  });
  const lines = useMemo(() => parseLines(f.text), [f.text]);
  const act = useAct(
    [
      [EP.PAGINATION],
      [API_ENDPOINTS.MP_ORDER.PAGINATION],
      [API_ENDPOINTS.MP_ORDER.SUMMARY],
    ],
    (r) =>
      r?.data?.id &&
      router.push(R.children.DETAIL.path.replace(":id", r.data.id)),
  );
  const columns: TableColumn<any>[] = [
    { field: "settlementNo", header: "Kỳ", width: 150 },
    {
      field: "shop",
      header: "Gian hàng",
      width: 200,
      body: (r) => r.shop?.name,
    },
    {
      field: "period",
      header: "Từ – đến",
      width: 190,
      body: (r) => `${dmy(r.periodFrom)} – ${dmy(r.periodTo)}`,
    },
    {
      field: "totalSale",
      header: "Giá trị bán",
      width: 140,
      body: (r) => money(r.totalSale),
    },
    {
      field: "totalFee",
      header: "Phí",
      width: 130,
      body: (r) => money(r.totalFee),
    },
    {
      field: "totalNet",
      header: "Sàn trả",
      width: 140,
      body: (r) => money(r.totalNet),
    },
    {
      field: "mismatchCount",
      header: "Dòng lệch",
      width: 110,
      body: (r) =>
        r.mismatchCount ? (
          <b className="text-red-600">{r.mismatchCount}</b>
        ) : (
          "0"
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
            onClick: (r) =>
              router.push(R.children.DETAIL.path.replace(":id", r.id)),
          },
        ]}
        toolbar={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Upload className="size-3.5" /> Nhập kỳ đối soát
          </Button>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        wide
        title="Nhập bảng sàn trả tiền"
        description="Dán bảng từ tệp của sàn: mỗi dòng gồm mã đơn, giá trị bán, phí sàn, phí vận chuyển, phí khác, tiền nhận. Hệ thống so từng đơn với đơn đã nhận."
        disabled={!f.shopId || !f.settlementNo.trim() || !lines.length}
        submitText={`Nhập ${lines.length} dòng`}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              shopId: f.shopId,
              settlementNo: f.settlementNo,
              periodFrom: f.periodFrom,
              periodTo: f.periodTo,
              paidAt: f.paidAt || undefined,
              lines,
            },
          })
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Gian hàng" required>
            <NativeSelect
              value={f.shopId}
              onChange={(v) => setF({ ...f, shopId: v })}
              options={(shops?.data ?? []).map((s) => ({
                label: s.name,
                value: s.id,
              }))}
            />
          </Field>
          <Field label="Số kỳ đối soát" required>
            <Input
              value={f.settlementNo}
              onChange={(e) => setF({ ...f, settlementNo: e.target.value })}
            />
          </Field>
          <Field label="Từ ngày">
            <Input
              type="date"
              value={f.periodFrom}
              onChange={(e) => setF({ ...f, periodFrom: e.target.value })}
            />
          </Field>
          <Field label="Đến ngày">
            <Input
              type="date"
              value={f.periodTo}
              onChange={(e) => setF({ ...f, periodTo: e.target.value })}
            />
          </Field>
          <Field label="Ngày sàn chuyển tiền">
            <Input
              type="date"
              value={f.paidAt}
              onChange={(e) => setF({ ...f, paidAt: e.target.value })}
            />
          </Field>
        </div>
        <Field
          label="Bảng đối soát"
          required
          hint={`${lines.length} dòng đọc được · tổng tiền nhận ${money(lines.reduce((s, l) => s + l.netAmount, 0))}`}
        >
          <Textarea
            rows={8}
            className="font-mono text-xs"
            placeholder={
              "SP001,2375000,285000,0,0,2090000\nSP003,250000,30000,0,0,220000"
            }
            value={f.text}
            onChange={(e) => setF({ ...f, text: e.target.value })}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
