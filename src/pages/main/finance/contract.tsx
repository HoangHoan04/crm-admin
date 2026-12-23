import { CONTRACT_STATUS, CONTRACT_TYPE, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  PromptDialog,
  QuickFilters,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Ban, Eye, FilePen, Plus, RefreshCw, Scale } from "lucide-react";
import { useState } from "react";

const EP = `${API}/contracts`;

function ContractDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [f, setF] = useState({
    contractType: "single",
    title: "",
    contractValue: "",
    startDate: today(),
    endDate: "",
    quotationId: "",
  });
  const { data: quotes } = usePaged<any>(
    `${API}/quotations/pagination`,
    { skip: 0, take: 50, where: { customerId: who?.id, status: "accepted" } },
    Boolean(who),
  );
  const act = useAct([[`${EP}/pagination`]]);
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Lập hợp đồng"
      description="Có thể lập từ báo giá đã được khách chấp nhận. Hợp đồng ký rồi thì không sửa; thay đổi lập phụ lục hoặc gia hạn."
      disabled={!who || !f.title}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: {
            customerId: who!.id,
            contractType: f.contractType,
            title: f.title,
            contractValue: f.contractValue
              ? Number(f.contractValue)
              : undefined,
            startDate: f.startDate || undefined,
            endDate: f.endDate || undefined,
            quotationId: f.quotationId || undefined,
          },
        })
      }
    >
      <Field label="Khách hàng" required>
        <SubjectPicker type="customer" value={who} onChange={setWho} />
      </Field>
      {who && quotes.length > 0 && (
        <Field label="Từ báo giá" hint="Chỉ báo giá khách đã chấp nhận">
          <NativeSelect
            value={f.quotationId}
            onChange={(v) => setF({ ...f, quotationId: v })}
            options={quotes.map((q) => ({
              value: q.id,
              label: `${q.code} · ${money(q.grandTotal)}`,
            }))}
            placeholder="Không dùng báo giá"
          />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Loại">
          <NativeSelect
            value={f.contractType}
            onChange={(v) => setF({ ...f, contractType: v || "single" })}
            options={opts(CONTRACT_TYPE)}
            placeholder="Hợp đồng lẻ"
          />
        </Field>
        <Field label="Giá trị">
          <Input
            type="number"
            value={f.contractValue}
            onChange={(e) => setF({ ...f, contractValue: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Tên hợp đồng" required>
        <Input
          value={f.title}
          onChange={(e) => setF({ ...f, title: e.target.value })}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Hiệu lực từ">
          <Input
            type="date"
            value={f.startDate}
            onChange={(e) => setF({ ...f, startDate: e.target.value })}
          />
        </Field>
        <Field
          label="Đến ngày"
          hint="Hệ thống nhắc gia hạn trước 60 và 30 ngày"
        >
          <Input
            type="date"
            value={f.endDate}
            onChange={(e) => setF({ ...f, endDate: e.target.value })}
          />
        </Field>
      </div>
    </FormDialog>
  );
}

function ContractDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const c = data?.data;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={c ? `${c.code} — ${c.title}` : "Hợp đồng"}
      wide
    >
      {c && (
        <>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              Khách: <b>{c.customer?.name}</b>
            </div>
            <div>
              Số HĐ: <b>{c.contractNo ?? "—"}</b>
            </div>
            <div>
              Trạng thái: <CrmTag items={CONTRACT_STATUS} code={c.status} />
            </div>
            <div>
              Giá trị: <b>{money(c.contractValue)}</b>
            </div>
            <div>
              Hiệu lực: {dmy(c.startDate)} → {dmy(c.endDate)}
            </div>
            <div>Ngày ký: {dmy(c.signedDate)}</div>
          </div>
          <div className="rounded-md border p-3 text-sm">
            Đã đặt theo hợp đồng: <b>{money(c.usedValue)}</b>
            {c.remainingValue !== null && (
              <>
                {" "}
                · Còn lại: <b>{money(c.remainingValue)}</b>
              </>
            )}
          </div>
          <div className="text-sm font-medium">Đơn hàng theo hợp đồng</div>
          <div className="rounded-md border text-sm">
            {(c.orders ?? []).map((o: any) => (
              <div
                key={o.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {o.code} · {dmy(o.orderDate)}
                </span>
                <span>{money(o.grandTotal)}</span>
              </div>
            ))}
            {!c.orders?.length && (
              <div className="px-3 py-2 text-muted-foreground">Chưa có đơn</div>
            )}
          </div>
        </>
      )}
    </FormDialog>
  );
}

type Quick = "all" | "signed" | "expiring" | "draft";
export default function ContractPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("all");
  const [kw, setKw] = useState("");
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      keyword: kw || undefined,
      status:
        quick === "signed" ? "signed" : quick === "draft" ? "draft" : undefined,
      expiringDays: quick === "expiring" ? 60 : undefined,
    },
  });
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const [sign, setSign] = useState<any>(null);
  const [term, setTerm] = useState<any>(null);
  const act = useAct([[`${EP}/pagination`]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "contractNo", header: "Số hợp đồng", width: 140 },
    { field: "title", header: "Tên", width: 260 },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    {
      field: "contractType",
      header: "Loại",
      width: 130,
      body: (r) => <CrmTag items={CONTRACT_TYPE} code={r.contractType} />,
    },
    {
      field: "contractValue",
      header: "Giá trị",
      width: 140,
      body: (r) => money(r.contractValue),
    },
    {
      field: "endDate",
      header: "Hết hạn",
      width: 110,
      body: (r) => dmy(r.endDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={CONTRACT_STATUS} code={r.status} />,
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
            onClick: (r) => setView(r.id),
          },
          {
            key: "rv",
            icon: <Scale className="size-3.5" />,
            tooltip: "Chuyển rà pháp lý",
            severity: "warning",
            visible: (r) => r.status === "draft",
            onClick: (r) =>
              act.mutate({ method: "put", url: `${EP}/${r.id}/review` }),
          },
          {
            key: "sg",
            icon: <FilePen className="size-3.5" />,
            tooltip: "Ghi nhận đã ký",
            severity: "success",
            visible: (r) => ["draft", "legal_review"].includes(r.status),
            onClick: setSign,
          },
          {
            key: "rn",
            icon: <RefreshCw className="size-3.5" />,
            tooltip: "Gia hạn (tạo hợp đồng mới)",
            severity: "help",
            visible: (r) => ["signed", "expired"].includes(r.status),
            onClick: (r) =>
              act.mutate({ method: "post", url: `${EP}/${r.id}/renew` }),
          },
          {
            key: "tm",
            icon: <Ban className="size-3.5" />,
            tooltip: "Chấm dứt",
            severity: "danger",
            visible: (r) => r.status === "signed",
            onClick: setTerm,
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Lập hợp đồng
            </Button>
            <QuickFilters
              items={[
                ["all", "Tất cả"],
                ["draft", "Nháp"],
                ["signed", "Đang hiệu lực"],
                ["expiring", "Sắp hết hạn 60 ngày"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <Input
              className="h-8 w-56"
              placeholder="Tìm mã, số, tên"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
            />
          </div>
        }
      />
      {open && <ContractDialog open onOpenChange={setOpen} />}
      {view && <ContractDetail id={view} onClose={() => setView(null)} />}
      {sign && (
        <PromptDialog
          open
          onOpenChange={() => setSign(null)}
          title={`Ghi nhận ký ${sign.code}`}
          fields={[
            {
              name: "signedDate",
              label: "Ngày ký",
              type: "date",
              required: true,
              defaultValue: today(),
            },
            { name: "contractNo", label: "Số hợp đồng", type: "text" },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${sign.id}/sign`,
              body: {
                signedDate: v.signedDate,
                contractNo: v.contractNo || undefined,
              },
            })
          }
        />
      )}
      {term && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setTerm(null)}
          title={`Chấm dứt ${term.code}`}
          fields={[
            { name: "note", label: "Lý do", type: "textarea", required: true },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${term.id}/terminate`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
