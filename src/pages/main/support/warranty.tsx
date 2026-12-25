import { CLAIM_STATUS } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  QuickFilters,
  RemoteSelect,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import { Textarea } from "@/components/ui/textarea";
import { useAct, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Edit, Plus, Wrench } from "lucide-react";
import { useState } from "react";

const EP = `${API}/warranties`;
const CLAIM = `${API}/warranty-claims`;
const NEXT: Record<string, string[]> = {
  received: ["in_repair", "rejected"],
  in_repair: ["ready", "rejected"],
  ready: ["returned"],
  rejected: ["returned"],
};

const InWarranty = ({ ok }: { ok: boolean }) => (
  <StatusTag
    severity={ok ? "success" : "danger"}
    value={ok ? "Còn hạn" : "Hết hạn"}
  />
);

function WarrantyTab() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [kw, setKw] = useState("");
  const [soon, setSoon] = useState<"" | "30">("");
  const q = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      keyword: kw.trim() || undefined,
      expiringDays: soon ? Number(soon) : undefined,
    },
  });
  const act = useAct([[`${EP}/pagination`], [`${CLAIM}/pagination`]]);
  const [open, setOpen] = useState(false);
  const [cust, setCust] = useState<{ id: string; name: string } | null>(null);
  const [f, setF] = useState({
    productId: "",
    serials: "",
    deliveredDate: today(),
    warrantyMonths: "",
    note: "",
  });
  const serialNos = f.serials
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const [claim, setClaim] = useState<any>(null);
  const [c, setC] = useState({ issue: "", defectLocation: "" });
  const columns: TableColumn<any>[] = [
    { field: "serialNo", header: "Số sê-ri", width: 170 },
    {
      field: "product",
      header: "Hàng",
      width: 220,
      body: (r) => r.product?.name,
    },
    {
      field: "customer",
      header: "Khách",
      width: 220,
      body: (r) => r.customer?.name,
    },
    {
      field: "deliveredDate",
      header: "Ngày giao",
      width: 110,
      body: (r) => dmy(r.deliveredDate),
    },
    {
      field: "expiresAt",
      header: "Bảo hành đến",
      width: 130,
      body: (r) => dmy(r.expiresAt),
    },
    {
      field: "inWarranty",
      header: "Tình trạng",
      width: 110,
      body: (r) => <InWarranty ok={r.inWarranty} />,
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
        onPage={setPage}
        emptyText="Chưa có số sê-ri nào"
        actions={[
          {
            key: "c",
            icon: <Wrench className="size-3.5" />,
            tooltip: "Nhận máy bảo hành",
            severity: "warning",
            onClick: (r) => {
              setC({ issue: "", defectLocation: "" });
              setClaim(r);
            },
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Ghi bảo hành
            </Button>
            <Input
              className="h-8 w-56"
              placeholder="Tìm số sê-ri, khách, hàng"
              value={kw}
              onChange={(e) => {
                setKw(e.target.value);
                setPage({ ...page, skip: 0 });
              }}
            />
            <QuickFilters
              items={[
                ["", "Tất cả"],
                ["30", "Sắp hết hạn 30 ngày"],
              ]}
              value={soon}
              onChange={(s) => {
                setSoon(s);
                setPage({ ...page, skip: 0 });
              }}
            />
          </div>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Ghi bảo hành khi giao hàng"
        disabled={!cust || !f.productId || !serialNos.length}
        onSubmit={async () => {
          await act.mutate({
            method: "post",
            url: EP,
            body: {
              serialNos,
              productId: f.productId,
              customerId: cust!.id,
              deliveredDate: f.deliveredDate,
              warrantyMonths: f.warrantyMonths
                ? Number(f.warrantyMonths)
                : undefined,
              note: f.note || undefined,
            },
          });
          setF({ ...f, serials: "", note: "" });
        }}
      >
        <Field label="Khách hàng" required>
          <SubjectPicker type="customer" value={cust} onChange={setCust} />
        </Field>
        <Field label="Hàng hóa" required>
          <RemoteSelect
            url={API_ENDPOINTS.PRODUCT.SELECT_BOX}
            value={f.productId}
            onChange={(v) => setF({ ...f, productId: v })}
          />
        </Field>
        <Field
          label={`Số sê-ri${serialNos.length ? ` (${serialNos.length})` : ""}`}
          required
          hint="Mỗi dòng một số, hoặc quét liên tiếp"
        >
          <Textarea
            value={f.serials}
            onChange={(e) => setF({ ...f, serials: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ngày giao">
            <Input
              type="date"
              value={f.deliveredDate}
              onChange={(e) => setF({ ...f, deliveredDate: e.target.value })}
            />
          </Field>
          <Field label="Số tháng" hint="Bỏ trống thì theo hàng hóa">
            <Input
              type="number"
              value={f.warrantyMonths}
              onChange={(e) => setF({ ...f, warrantyMonths: e.target.value })}
            />
          </Field>
        </div>
      </FormDialog>
      <FormDialog
        open={!!claim}
        onOpenChange={(o) => !o && setClaim(null)}
        title={`Nhận máy ${claim?.serialNo ?? ""}`}
        description={
          claim &&
          (claim.inWarranty
            ? `Còn bảo hành đến ${dmy(claim.expiresAt)}.`
            : `Đã hết bảo hành từ ${dmy(claim.expiresAt)}, sửa có thu phí.`)
        }
        submitText="Lập phiếu"
        disabled={!c.issue.trim()}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: CLAIM,
            body: {
              warrantyId: claim.id,
              issue: c.issue,
              defectLocation: c.defectLocation || undefined,
            },
          })
        }
      >
        <Field label="Tình trạng khách báo" required>
          <Textarea
            value={c.issue}
            onChange={(e) => setC({ ...c, issue: e.target.value })}
          />
        </Field>
        <Field label="Nơi giữ máy">
          <Input
            value={c.defectLocation}
            onChange={(e) => setC({ ...c, defectLocation: e.target.value })}
          />
        </Field>
      </FormDialog>
    </div>
  );
}

function ClaimTab() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [status, setStatus] = useState("");
  const [kw, setKw] = useState("");
  const q = usePaged<any>(`${CLAIM}/pagination`, {
    ...page,
    where: { status: status || undefined, keyword: kw.trim() || undefined },
  });
  const act = useAct([[`${CLAIM}/pagination`], [`${EP}/pagination`]]);
  const [e, setE] = useState<any>(null);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Phiếu", width: 130 },
    {
      field: "serial",
      header: "Số sê-ri",
      width: 160,
      body: (r) => r.warranty?.serialNo,
    },
    {
      field: "product",
      header: "Hàng",
      width: 200,
      body: (r) => r.warranty?.product?.name,
    },
    {
      field: "customer",
      header: "Khách",
      width: 200,
      body: (r) => r.warranty?.customer?.name,
    },
    { field: "issue", header: "Tình trạng", width: 220 },
    {
      field: "receivedAt",
      header: "Nhận lúc",
      width: 140,
      body: (r) => dmyhm(r.receivedAt),
    },
    {
      field: "inWarranty",
      header: "Hạn",
      width: 100,
      body: (r) => <InWarranty ok={r.inWarranty} />,
    },
    {
      field: "repairFee",
      header: "Phí sửa",
      width: 110,
      body: (r) => money(r.repairFee),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={CLAIM_STATUS} code={r.status} />,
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
        onPage={setPage}
        emptyText="Không có phiếu"
        actions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Cập nhật",
            severity: "warning",
            visible: (r) => r.status !== "returned",
            onClick: (r) =>
              setE({
                ...r,
                next: "",
                repairFee: r.repairFee ?? "",
                resolution: r.resolution ?? "",
                workNote: r.workNote ?? "",
                defectLocation: r.defectLocation ?? "",
                replacementSerialNo: r.replacementSerialNo ?? "",
              }),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              className="h-8 w-56"
              placeholder="Tìm mã phiếu, số sê-ri"
              value={kw}
              onChange={(x) => setKw(x.target.value)}
            />
            <QuickFilters
              items={[
                ["", "Tất cả"],
                ...Object.values(CLAIM_STATUS).map(
                  (s) => [s.code, s.name] as [string, string],
                ),
              ]}
              value={status}
              onChange={(s) => {
                setStatus(s);
                setPage({ ...page, skip: 0 });
              }}
            />
          </div>
        }
      />
      {e && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setE(null)}
          title={`Phiếu ${e.code}`}
          description={
            e.inWarranty
              ? "Máy còn bảo hành."
              : "Máy hết bảo hành: ghi phí khách đã đồng ý trước khi sửa."
          }
          onSubmit={() =>
            act.mutate({
              method: "patch",
              url: `${CLAIM}/${e.id}`,
              body: {
                status: e.next || undefined,
                resolution: e.resolution || undefined,
                repairFee: e.repairFee === "" ? undefined : Number(e.repairFee),
                replacementSerialNo: e.replacementSerialNo || undefined,
                workNote: e.workNote || undefined,
                defectLocation: e.defectLocation || undefined,
              },
            })
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Chuyển sang">
              <NativeSelect
                value={e.next}
                onChange={(v) => setE({ ...e, next: v })}
                placeholder={`Giữ: ${CLAIM_STATUS[e.status]?.name}`}
                options={(NEXT[e.status] ?? []).map((s) => ({
                  value: s,
                  label: CLAIM_STATUS[s].name,
                }))}
              />
            </Field>
            <Field label="Phí sửa" required={!e.inWarranty}>
              <Input
                type="number"
                value={e.repairFee}
                onChange={(x) => setE({ ...e, repairFee: x.target.value })}
              />
            </Field>
          </div>
          <Field label="Cách xử lý">
            <NativeSelect
              value={e.resolution}
              onChange={(v) => setE({ ...e, resolution: v })}
              options={RESOLUTIONS}
              placeholder="Chưa chọn"
            />
          </Field>
          {e.resolution === "replace" && (
            <Field
              label="Số sê-ri máy đổi"
              required
              hint="Máy mới hưởng phần bảo hành còn lại của máy cũ"
            >
              <Input
                value={e.replacementSerialNo}
                onChange={(x) =>
                  setE({ ...e, replacementSerialNo: x.target.value })
                }
              />
            </Field>
          )}
          <Field label="Nơi giữ máy">
            <Input
              value={e.defectLocation}
              onChange={(x) => setE({ ...e, defectLocation: x.target.value })}
            />
          </Field>
          <Field label="Ghi chú sửa chữa">
            <Textarea
              value={e.workNote}
              onChange={(x) => setE({ ...e, workNote: x.target.value })}
            />
          </Field>
        </FormDialog>
      )}
    </div>
  );
}

const RESOLUTIONS = [
  { value: "repair", label: "Sửa" },
  { value: "replace", label: "Đổi máy khác" },
  { value: "paid_repair", label: "Sửa có thu phí" },
];

/** Bảo hành theo số sê-ri và phiếu sửa chữa (NV-09). */
export default function WarrantyPage() {
  return (
    <BaseView
      tabs={[
        { key: "w", title: "Số sê-ri", content: <WarrantyTab /> },
        { key: "c", title: "Phiếu bảo hành", content: <ClaimTab /> },
      ]}
    />
  );
}
