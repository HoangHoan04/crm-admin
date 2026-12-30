import {
  EINVOICE_STATUS,
  INVOICE_ADJUSTMENT,
  INVOICE_KIND,
  INVOICE_STATUS,
  opts,
  PAYMENT_METHOD,
} from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  downloadFile,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  PaymentQr,
  PromptDialog,
  QrAccountButton,
  QuickFilters,
  StatTiles,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useToast } from "@/store/toastStore";
import { useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  Download,
  Eye,
  FileCheck2,
  FilePenLine,
  FileSearch,
  Send,
} from "lucide-react";
import { useState } from "react";
import { AdjustInvoiceDialog } from "./AdjustInvoiceDialog";

const EP = `${API}/invoices`;

export function InvoiceStatusTag({ i }: { i: any }) {
  if (i.kind === "credit_note" && i.status === "issued")
    return <span className="text-sm text-green-700">Đã ghi số</span>;
  return <CrmTag items={INVOICE_STATUS} code={i.status} />;
}

/** Nhà cung cấp có thể trả lời chậm, tài liệu của họ khuyên chờ ít nhất 90 giây. */
const SLOW = 170_000;

type EInvoiceConfig = {
  data: {
    ready: boolean;
    missing: string[];
    canPreview: boolean;
    canFile: boolean;
  };
};
const useEInvoiceConfig = () =>
  useGet<EInvoiceConfig>(`${EP}/einvoice/config`).data?.data;

/** Tải PDF (xem trước hoặc hóa đơn đã phát hành). */
function PdfButton({ id, preview }: { id: string; preview?: boolean }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant="outline"
      className="self-start"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const r: any = await rootApiService.post(
            `${EP}/${id}/einvoice/${preview ? "preview" : "file"}`,
            {},
            undefined,
            SLOW,
          );
          downloadFile(r.data);
        } catch (e: any) {
          showToast({ type: "error", title: "Lỗi", message: e?.message });
        } finally {
          setBusy(false);
        }
      }}
    >
      {preview ? (
        <FileSearch className="size-3.5" />
      ) : (
        <Download className="size-3.5" />
      )}
      {busy ? "Đang tải…" : preview ? "Tải bản xem trước" : "Tải PDF hóa đơn"}
    </Button>
  );
}

function PublishDialog({
  invoice: i,
  canPreview,
  onClose,
}: {
  invoice: any;
  canPreview: boolean;
  onClose: () => void;
}) {
  const act = useAct([[`${EP}/pagination`]]);
  const qc = useQueryClient();
  const uncertain = ["unknown", "sending"].includes(i.einvoiceStatus);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={`Phát hành hóa đơn điện tử cho ${i.code}`}
      description={
        uncertain
          ? "Lần gửi trước chưa rõ kết quả. Hệ thống tra với nhà cung cấp trước: đã phát hành thì lấy số về, chưa có thì mới gửi lại."
          : "Hóa đơn đã phát hành thì không xóa được, chỉ điều chỉnh hoặc thay thế. Bạn kiểm tra kỹ trước khi gửi."
      }
      submitText={uncertain ? "Tra và phát hành" : "Phát hành"}
      onSubmit={() =>
        act
          .mutate({
            method: "post",
            url: `${EP}/${i.id}/einvoice/publish`,
            timeout: SLOW,
          })
          // Gửi hỏng thì trạng thái vẫn đổi, phải đọc lại danh sách.
          .catch((e: unknown) => {
            qc.invalidateQueries({ queryKey: [`${EP}/pagination`] });
            throw e;
          })
      }
    >
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          Khách: <b>{i.customer?.name}</b>
        </div>
        <div>Ngày giao: {dmy(i.deliveryDate)}</div>
        <div>Tiền hàng: {money(i.subtotal)}</div>
        <div>Thuế: {money(i.taxAmount)}</div>
        <div>
          Tổng: <b>{money(i.total)}</b>
        </div>
      </div>
      {i.einvoiceError && (
        <p className="text-sm text-red-600">Lần trước: {i.einvoiceError}</p>
      )}
      {canPreview && <PdfButton id={i.id} preview />}
    </FormDialog>
  );
}

export function InvoiceDetail({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const i = data?.data;
  const einvoice = useEInvoiceConfig();
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={
        i
          ? `${i.code}${i.invoiceNo ? ` · số ${i.invoiceSymbol ?? ""} ${i.invoiceNo}` : ""}`
          : "Hóa đơn"
      }
      wide
    >
      {i && (
        <>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              Khách: <b>{i.customer?.name}</b>
            </div>
            <div>
              Đơn: <b>{i.salesOrder?.code ?? "—"}</b>
            </div>
            <div>
              {i.adjustmentType ? (
                <CrmTag items={INVOICE_ADJUSTMENT} code={i.adjustmentType} />
              ) : (
                <CrmTag items={INVOICE_KIND} code={i.kind} />
              )}{" "}
              <CrmTag items={INVOICE_STATUS} code={i.status} />
            </div>
            <div>Ngày giao: {dmy(i.deliveryDate)}</div>
            <div>Ngày hóa đơn: {dmy(i.invoiceDate)}</div>
            <div>
              Hạn thanh toán:{" "}
              <b className={i.daysOverdue > 0 ? "text-red-600" : ""}>
                {dmy(i.dueDate)}
                {i.daysOverdue > 0 ? ` (quá ${i.daysOverdue} ngày)` : ""}
              </b>
            </div>
          </div>
          {(i.original || i.replacedBy) && (
            <div className="rounded-md border p-3 text-sm">
              {i.original && (
                <div>
                  {i.adjustmentType === "replace" ? "Thay thế" : "Điều chỉnh"}{" "}
                  cho hóa đơn{" "}
                  <b>
                    {i.original.invoiceSymbol}{" "}
                    {i.original.invoiceNo ?? i.original.code}
                  </b>
                  {i.original.invoiceDate && (
                    <> ngày {dmy(i.original.invoiceDate)}</>
                  )}
                  {i.adjustmentReason && <>. Nội dung: {i.adjustmentReason}</>}
                </div>
              )}
              {i.replacedBy && (
                <div>
                  Đã bị thay thế bởi hóa đơn{" "}
                  <b>
                    {i.replacedBy.invoiceSymbol} {i.replacedBy.invoiceNo}
                  </b>
                </div>
              )}
            </div>
          )}
          {i.kind === "invoice" && <PaymentQr kind="invoice" id={i.id} />}
          {i.einvoiceStatus && (
            <div className="flex flex-col gap-2 rounded-md border p-3 text-sm">
              <div>
                Hóa đơn điện tử:{" "}
                <CrmTag items={EINVOICE_STATUS} code={i.einvoiceStatus} />{" "}
                {i.einvoiceSentAt && <>gửi lúc {dmyhm(i.einvoiceSentAt)}</>}
              </div>
              {i.einvoiceResult?.taxAuthorityCode && (
                <div>Mã cơ quan thuế: {i.einvoiceResult.taxAuthorityCode}</div>
              )}
              {i.einvoiceResult?.lookupCode && (
                <div>Mã tra cứu: {i.einvoiceResult.lookupCode}</div>
              )}
              {i.einvoiceError && (
                <div className="text-red-600">{i.einvoiceError}</div>
              )}
              {i.einvoiceResult && einvoice?.canFile && <PdfButton id={i.id} />}
            </div>
          )}
          <div className="rounded-md border text-sm">
            <div className="grid grid-cols-[1fr_80px_130px_70px_140px] gap-2 border-b bg-muted/50 px-3 py-1.5 font-medium">
              <span>Hàng</span>
              <span className="text-right">SL</span>
              <span className="text-right">Đơn giá thực</span>
              <span className="text-right">Thuế</span>
              <span className="text-right">Thành tiền</span>
            </div>
            {(i.lines ?? []).map((l: any) => (
              <div
                key={l.id}
                className="grid grid-cols-[1fr_80px_130px_70px_140px] gap-2 border-b px-3 py-1.5 last:border-0"
              >
                <span>{l.description ?? l.product?.name}</span>
                <span className="text-right">{Number(l.qty)}</span>
                <span className="text-right">{money(l.unitPrice)}</span>
                <span className="text-right">{Number(l.taxRate)}%</span>
                <span className="text-right">{money(l.netAmount)}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-3 text-sm">
            <div>
              Tiền hàng: <b>{money(i.subtotal)}</b>
            </div>
            <div>
              Thuế: <b>{money(i.taxAmount)}</b>
            </div>
            <div>
              Tổng: <b>{money(i.total)}</b>
            </div>
            <div>
              Đã giảm: <b>{money(i.creditedAmount)}</b>
            </div>
            <div>
              Đã thu: <b className="text-green-700">{money(i.paidAmount)}</b>
            </div>
            <div>
              Còn phải thu:{" "}
              <b className="text-red-600">{money(i.outstanding)}</b>
            </div>
          </div>
          <div className="text-sm font-medium">Tiền đã gắn vào hóa đơn</div>
          <div className="rounded-md border text-sm">
            {(i.allocations ?? []).map((a: any) => (
              <div
                key={a.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {a.payment?.code} · {dmy(a.allocatedDate)} ·{" "}
                  {PAYMENT_METHOD[a.payment?.method]?.name ?? a.payment?.method}
                </span>
                <span>{money(a.amount)}</span>
              </div>
            ))}
            {!i.allocations?.length && (
              <div className="px-3 py-2 text-muted-foreground">Chưa thu</div>
            )}
          </div>
          {i.credits?.length > 0 && (
            <div className="text-sm">
              Hóa đơn điều chỉnh, thay thế:{" "}
              {i.credits
                .map(
                  (c: any) =>
                    `${c.invoiceNo ? `số ${c.invoiceNo}` : c.code} (${c.adjustmentType ? INVOICE_ADJUSTMENT[c.adjustmentType]?.name.toLowerCase() : "trả hàng"}, ${money(c.total)}${c.status === "requested" ? ", chờ ghi số" : c.status === "cancelled" ? ", đã hủy" : ""})`,
                )
                .join("; ")}
            </div>
          )}
          {i.notes?.length > 0 && (
            <div className="text-sm">
              <div className="font-medium">Ghi chú thu nợ</div>
              {i.notes.map((n: any) => (
                <div key={n.id} className="text-muted-foreground">
                  {dmyhm(n.createdDate)} · {n.authorName}: {n.note}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </FormDialog>
  );
}

type Quick = "requested" | "open" | "overdue" | "all";
export default function InvoicePage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("requested");
  const [kind, setKind] = useState("");
  const [kw, setKw] = useState("");
  const where = {
    keyword: kw || undefined,
    kind: kind || undefined,
    status: quick === "requested" ? "requested" : undefined,
    openOnly: quick === "open" || undefined,
    overdue: quick === "overdue" || undefined,
  };
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where,
  });
  const { total: nReq } = usePaged<any>(`${EP}/pagination`, {
    skip: 0,
    take: 1,
    where: { status: "requested" },
  });
  const { total: nOver } = usePaged<any>(`${EP}/pagination`, {
    skip: 0,
    take: 1,
    where: { overdue: true },
  });
  const [view, setView] = useState<string | null>(null);
  const [issue, setIssue] = useState<any>(null);
  const [publish, setPublish] = useState<any>(null);
  const [adjust, setAdjust] = useState<string | null>(null);
  const einvoice = useEInvoiceConfig();
  const [cancel, setCancel] = useState<any>(null);
  const act = useAct([[`${EP}/pagination`]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "invoiceNo",
      header: "Số hóa đơn",
      width: 140,
      body: (r) =>
        r.invoiceNo ? (
          `${r.invoiceSymbol ?? ""} ${r.invoiceNo}`
        ) : (
          <span className="text-amber-600">Chưa ghi số</span>
        ),
    },
    {
      field: "kind",
      header: "Loại",
      width: 120,
      body: (r) =>
        r.adjustmentType ? (
          <CrmTag items={INVOICE_ADJUSTMENT} code={r.adjustmentType} />
        ) : (
          <CrmTag items={INVOICE_KIND} code={r.kind} />
        ),
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    {
      field: "salesOrder",
      header: "Đơn",
      width: 130,
      body: (r) => r.salesOrder?.code,
    },
    {
      field: "total",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.total),
    },
    {
      field: "outstanding",
      header: "Còn phải thu",
      width: 140,
      body: (r) => <b>{money(r.outstanding)}</b>,
    },
    {
      field: "dueDate",
      header: "Hạn",
      width: 140,
      body: (r) => (
        <span className={r.daysOverdue > 0 ? "font-semibold text-red-600" : ""}>
          {dmy(r.dueDate)}
          {r.daysOverdue > 0 ? ` · quá ${r.daysOverdue}n` : ""}
        </span>
      ),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 130,
      body: (r) => (
        <div className="flex flex-col items-start gap-1">
          <CrmTag items={INVOICE_STATUS} code={r.status} />
          {r.status === "requested" && r.einvoiceStatus && (
            <span title={r.einvoiceError ?? undefined}>
              <CrmTag items={EINVOICE_STATUS} code={r.einvoiceStatus} />
            </span>
          )}
        </div>
      ),
    },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          {
            label: "Đề nghị chờ ghi số",
            value: nReq,
            tone: nReq ? "text-amber-600" : "",
            onClick: () => setQuick("requested"),
            active: quick === "requested",
          },
          {
            label: "Quá hạn",
            value: nOver,
            tone: nOver ? "text-red-600" : "",
            onClick: () => setQuick("overdue"),
            active: quick === "overdue",
          },
        ]}
      />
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
            key: "pb",
            icon: <Send className="size-3.5" />,
            tooltip: "Phát hành hóa đơn điện tử",
            severity: "success",
            visible: (r) => !!einvoice?.ready && r.status === "requested",
            onClick: setPublish,
          },
          {
            key: "is",
            icon: <FileCheck2 className="size-3.5" />,
            tooltip: "Ghi số hóa đơn đã phát hành ở nơi khác",
            severity: "success",
            visible: (r) => r.status === "requested",
            onClick: setIssue,
          },
          {
            key: "cc",
            icon: <Ban className="size-3.5" />,
            tooltip: "Hủy đề nghị",
            severity: "danger",
            visible: (r) =>
              r.status === "requested" &&
              (r.kind === "invoice" || !!r.adjustmentType),
            onClick: setCancel,
          },
          {
            key: "adj",
            icon: <FilePenLine className="size-3.5" />,
            tooltip: "Điều chỉnh hoặc thay thế",
            severity: "warning",
            visible: (r) =>
              r.kind === "invoice" &&
              ["issued", "partially_paid", "paid"].includes(r.status) &&
              !["increase", "decrease", "info"].includes(r.adjustmentType),
            onClick: (r) => setAdjust(r.id),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <QuickFilters
              items={[
                ["requested", "Chờ ghi số"],
                ["open", "Còn phải thu"],
                ["overdue", "Quá hạn"],
                ["all", "Tất cả"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <NativeSelect
              value={kind}
              onChange={setKind}
              options={opts(INVOICE_KIND)}
              placeholder="Mọi loại"
            />
            <Input
              className="h-8 w-56"
              placeholder="Tìm mã, số hóa đơn, khách"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
            />
            <QrAccountButton />
          </div>
        }
      />
      {einvoice && !einvoice.ready && (
        <p className="mt-2 text-xs text-muted-foreground">
          Chưa nối nhà cung cấp hóa đơn điện tử, kế toán phát hành trên trang
          của nhà cung cấp rồi ghi số vào đây. Máy chủ còn thiếu:{" "}
          {einvoice.missing.join(", ")}.
        </p>
      )}
      {publish && (
        <PublishDialog
          invoice={publish}
          canPreview={!!einvoice?.canPreview}
          onClose={() => setPublish(null)}
        />
      )}
      {view && <InvoiceDetail id={view} onClose={() => setView(null)} />}
      {adjust && (
        <AdjustInvoiceDialog id={adjust} onClose={() => setAdjust(null)} />
      )}
      {issue && (
        <PromptDialog
          open
          onOpenChange={() => setIssue(null)}
          title={`Ghi số hóa đơn cho ${issue.code}`}
          description={`Hàng đã giao ${dmy(issue.deliveryDate)}; hóa đơn lập theo thời điểm giao hàng. Tổng ${money(issue.total)}. Hạn thanh toán tính từ ngày hóa đơn theo điều khoản của đơn; tiền cọc tự gắn vào.`}
          fields={[
            {
              name: "invoiceSymbol",
              label: "Ký hiệu",
              type: "text",
              placeholder: "1C26TAA",
            },
            {
              name: "invoiceNo",
              label: "Số hóa đơn",
              type: "text",
              required: true,
            },
            {
              name: "invoiceDate",
              label: "Ngày hóa đơn",
              type: "date",
              required: true,
              defaultValue: issue.deliveryDate ?? today(),
            },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${issue.id}/issue`,
              body: {
                invoiceNo: v.invoiceNo,
                invoiceSymbol: v.invoiceSymbol || undefined,
                invoiceDate: v.invoiceDate,
              },
            })
          }
        />
      )}
      {cancel && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setCancel(null)}
          title={`Hủy đề nghị ${cancel.code}`}
          fields={[
            { name: "note", label: "Lý do", type: "textarea", required: true },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${cancel.id}/cancel`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
