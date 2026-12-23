import { ROUTES } from "@/common/constants";
import { QUOTATION_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  dmyhm,
  InfoItem,
  money,
  percent,
  PromptDialog,
  TotalsBox,
  type PromptField,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReasonOptions } from "@/hooks/catalog";
import {
  quotationHooks,
  usePaymentTermOptions,
  useQuotationAction,
} from "@/hooks/sales";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Check,
  CopyPlus,
  Edit,
  History,
  Info,
  Printer,
  Send,
  ShoppingCart,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const R = ROUTES.MAIN.SALES.children.QUOTATION;
const ACTION_LABEL: Record<string, string> = {
  submit: "Gửi duyệt",
  approve: "Duyệt",
  reject: "Trả lại",
  recall: "Rút lại",
  cancel: "Hủy",
};

type DialogKey =
  "submit" | "approve" | "return" | "reject" | "extend" | "order";

export default function DetailQuotationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: q, isLoading } = quotationHooks.useDetail(id);
  const { onRemove } = quotationHooks.useRemove(() => navigate(R.path));
  const act = useQuotationAction();
  const { data: rejectReasons } = useReasonOptions("opportunity_lost");
  const { data: terms } = usePaymentTermOptions();
  const [dialog, setDialog] = useState<DialogKey | null>(null);

  if (isLoading) return <BaseView isLoading />;
  if (!q)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy báo giá
        </div>
      </BaseView>
    );

  const run = (action: string, body?: unknown, method?: "PUT" | "POST") =>
    act.mutate({ id: q.id, action, body, method });
  const s = q.status;
  const isLatest = !q.revisions?.length || q.revisions[0].id === q.id;

  const dialogs: Record<
    DialogKey,
    {
      title: string;
      description?: string;
      fields: PromptField[];
      onSubmit: (v: any) => Promise<unknown>;
      submitText?: string;
      destructive?: boolean;
    }
  > = {
    submit: {
      title: "Gửi duyệt báo giá",
      description:
        q.requiredApprovalLevel > 0
          ? `Tổng chiết khấu ${percent(q.totalDiscountPercent)} — cần ${q.requiredApprover ?? `mức ${q.requiredApprovalLevel}`} duyệt.`
          : "Trong mức nhân viên tự quyết, báo giá sẽ được duyệt ngay.",
      fields: [
        { name: "comment", label: "Ghi chú cho người duyệt", type: "textarea" },
      ],
      onSubmit: (v) => run("submit", v),
    },
    approve: {
      title: "Duyệt báo giá",
      fields: [{ name: "comment", label: "Ý kiến", type: "textarea" }],
      onSubmit: (v) => run("approve", v),
    },
    return: {
      title: "Trả lại báo giá",
      description: "Báo giá về nháp để người bán sửa.",
      destructive: true,
      submitText: "Trả lại",
      fields: [
        { name: "comment", label: "Lý do", type: "textarea", required: true },
      ],
      onSubmit: (v) => run("return", v),
    },
    reject: {
      title: "Khách từ chối báo giá",
      destructive: true,
      submitText: "Ghi nhận từ chối",
      fields: [
        {
          name: "reasonId",
          label: "Lý do",
          type: "select",
          options: rejectReasons.map((r) => ({
            label: r.label,
            value: r.value,
          })),
        },
        { name: "comment", label: "Ghi chú", type: "textarea" },
      ],
      onSubmit: (v) => run("reject", v),
    },
    extend: {
      title: "Gia hạn báo giá",
      fields: [
        {
          name: "validUntil",
          label: "Hiệu lực đến",
          type: "date",
          required: true,
          defaultValue: dayjs().add(15, "day").format("YYYY-MM-DD"),
        },
      ],
      onSubmit: (v) => run("extend", v),
    },
    order: {
      title: "Lập đơn hàng từ báo giá",
      description: "Đơn lấy nguyên hàng, giá, chiết khấu của báo giá này.",
      submitText: "Lập đơn",
      fields: [
        {
          name: "paymentTermId",
          label: "Điều khoản thanh toán",
          type: "select",
          options: terms.map((t) => ({ label: t.label, value: t.value })),
        },
        {
          name: "expectedDeliveryDate",
          label: "Ngày giao dự kiến",
          type: "date",
        },
        {
          name: "shipToAddress",
          label: "Địa chỉ giao",
          type: "text",
          defaultValue: q.customer?.address,
        },
      ],
      onSubmit: async (v) => {
        const res: any = await run("order", v, "POST");
        if (res?.data?.id)
          navigate(
            ROUTES.MAIN.SALES.children.SALES_ORDER.children.DETAIL.path.replace(
              ":id",
              res.data.id,
            ),
          );
      },
    },
  };

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6 print:p-0">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">
                    Báo giá {q.code}{" "}
                    <span className="font-normal text-muted-foreground">
                      lần {q.revision}
                    </span>
                  </h2>
                  <CrmTag items={QUOTATION_STATUS} code={s} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {q.customer?.name} · Phụ trách:{" "}
                  {q.ownerEmployee?.fullName ?? "—"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                {s === "draft" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(R.children.EDIT.path.replace(":id", q.id))
                    }
                  >
                    <Edit className="size-3.5" /> Sửa
                  </Button>
                )}
                {s === "draft" && (
                  <Button size="sm" onClick={() => setDialog("submit")}>
                    <Send className="size-3.5" /> Gửi duyệt
                  </Button>
                )}
                {s === "pending" && (
                  <Button size="sm" onClick={() => setDialog("approve")}>
                    <Check className="size-3.5" /> Duyệt
                  </Button>
                )}
                {s === "pending" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDialog("return")}
                  >
                    <Undo2 className="size-3.5" /> Trả lại
                  </Button>
                )}
                {["pending", "approved"].includes(s) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => run("recall")}
                  >
                    Rút lại
                  </Button>
                )}
                {s === "approved" && (
                  <Button size="sm" onClick={() => run("sent")}>
                    <Send className="size-3.5" /> Đã gửi khách
                  </Button>
                )}
                {s === "sent" && (
                  <Button size="sm" onClick={() => run("accept")}>
                    <Check className="size-3.5" /> Khách chấp nhận
                  </Button>
                )}
                {s === "sent" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDialog("reject")}
                  >
                    <X className="size-3.5" /> Khách từ chối
                  </Button>
                )}
                {["sent", "expired", "approved"].includes(s) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("extend")}
                  >
                    Gia hạn
                  </Button>
                )}
                {["approved", "sent", "expired", "rejected"].includes(s) &&
                  isLatest && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const res: any = await run("revise", undefined, "POST");
                        if (res?.data?.id)
                          navigate(
                            R.children.EDIT.path.replace(":id", res.data.id),
                          );
                      }}
                    >
                      <CopyPlus className="size-3.5" /> Phiên bản mới
                    </Button>
                  )}
                {s === "accepted" && (
                  <Button size="sm" onClick={() => setDialog("order")}>
                    <ShoppingCart className="size-3.5" /> Lập đơn hàng
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                >
                  <Printer className="size-3.5" /> In
                </Button>
                {s === "draft" && q.revision === 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(q.id)}
                  >
                    <Trash2 className="size-3.5" /> Xóa
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft className="size-3.5" /> Quay lại
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="grid grid-cols-2 gap-5 p-6 md:grid-cols-4">
              <InfoItem label="Ngày báo giá" value={dmy(q.quoteDate)} />
              <InfoItem label="Hiệu lực đến" value={dmy(q.validUntil)} />
              <InfoItem label="Người nhận" value={q.contact?.fullName ?? "—"} />
              <InfoItem
                label="Cơ hội"
                value={
                  q.opportunity ? (
                    <button
                      className="hover:underline"
                      onClick={() =>
                        navigate(
                          ROUTES.MAIN.SALES.children.OPPORTUNITY.children.DETAIL.path.replace(
                            ":id",
                            q.opportunity!.id,
                          ),
                        )
                      }
                    >
                      {q.opportunity.code}
                    </button>
                  ) : (
                    "—"
                  )
                }
              />
              <InfoItem
                label="Tổng chiết khấu"
                value={percent(q.totalDiscountPercent)}
              />
              <InfoItem
                label="Cần duyệt"
                value={
                  q.requiredApprovalLevel > 0
                    ? (q.requiredApprover ?? `Mức ${q.requiredApprovalLevel}`)
                    : "Không (tự quyết)"
                }
              />
              <InfoItem
                label="Lãi gộp"
                value={q.marginPercent != null ? percent(q.marginPercent) : "—"}
              />
              {q.belowFloor && (
                <InfoItem
                  label="Cảnh báo"
                  value={
                    <span className="text-red-600">Có dòng dưới giá sàn</span>
                  }
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hàng hóa</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[800px] text-sm">
                  <thead className="bg-muted text-left text-xs text-muted-foreground">
                    <tr>
                      {[
                        "#",
                        "Hàng hóa",
                        "ĐVT",
                        "SL",
                        "Đơn giá",
                        "CK dòng",
                        "CK đơn phân bổ",
                        "Thành tiền",
                        "Thuế",
                      ].map((h) => (
                        <th key={h} className="px-3 py-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(q.lines ?? []).map((l) => (
                      <tr key={l.id} className="border-t">
                        <td className="px-3 py-2">{l.lineNo}</td>
                        <td className="px-3 py-2">
                          {l.description}
                          <div className="text-xs text-muted-foreground">
                            {l.product?.code}
                          </div>
                        </td>
                        <td className="px-3 py-2">{l.uomCode}</td>
                        <td className="px-3 py-2 text-right">
                          {Number(l.qty).toLocaleString("vi-VN")}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {money(l.listPrice)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {percent(l.lineDiscountPercent)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {money(l.allocatedOrderDiscount)}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          {money(l.netAmount)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {percent(l.taxRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TotalsBox totals={q as any} approverName={q.requiredApprover} />
              {q.terms && (
                <p className="whitespace-pre-line text-sm">
                  <b>Điều khoản:</b> {q.terms}
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 print:hidden">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lịch sử duyệt</CardTitle>
              </CardHeader>
              <CardContent>
                {!q.approvals?.length && (
                  <p className="text-sm text-muted-foreground">
                    Chưa gửi duyệt.
                  </p>
                )}
                <ol className="relative ml-2 border-l">
                  {(q.approvals ?? []).map((a) => (
                    <li key={a.id} className="mb-3 ml-4">
                      <span className="absolute -left-1.5 mt-1.5 size-3 rounded-full border bg-primary" />
                      <div className="text-sm font-semibold">
                        {ACTION_LABEL[a.action] ?? a.action} · {a.actorName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {dmyhm(a.actedAt)}
                        {a.comment ? ` · ${a.comment}` : ""}
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Các phiên bản</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {(q.revisions ?? []).map((r) => (
                  <button
                    key={r.id}
                    disabled={r.id === q.id}
                    className="flex items-center justify-between rounded-md border p-2 text-sm hover:border-primary disabled:border-primary disabled:bg-primary/5"
                    onClick={() =>
                      navigate(R.children.DETAIL.path.replace(":id", r.id))
                    }
                  >
                    <span>Lần {r.revision}</span>
                    <span className="flex items-center gap-2">
                      {money(r.grandTotal)}{" "}
                      <CrmTag items={QUOTATION_STATUS} code={r.status} />
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="QuotationEntity"
          entityId={q.id}
          title={`Lịch sử: ${q.code}`}
        />
      ),
    },
  ];

  const d = dialog ? dialogs[dialog] : null;
  return (
    <>
      <BaseView tabs={tabs} />
      <PromptDialog
        open={Boolean(d)}
        onOpenChange={(o) => !o && setDialog(null)}
        title={d?.title ?? ""}
        description={d?.description}
        fields={d?.fields ?? []}
        submitText={d?.submitText}
        destructive={d?.destructive}
        onSubmit={(v) => d!.onSubmit(v)}
      />
    </>
  );
}
