import { ROUTES } from "@/common/constants";
import {
  TICKET_CHANNEL,
  TICKET_PRIORITY,
  TICKET_TYPE,
  toFormOptions,
} from "@/common/enums";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SaveTicketDto } from "@/dto";
import { customerHooks, useCustomerOptions } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { orderHooks, useProductOptions } from "@/hooks/sales";
import { ticketHooks, useSlaPolicies } from "@/hooks/support";
import { useRouter } from "@/routes/hooks";
import useQuery from "@/routes/hooks/use-query";
import { useState } from "react";

const R = ROUTES.MAIN.SUPPORT.children.TICKET;
const sel =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm";
const fmtMin = (m: number) =>
  m >= 480 && m % 480 === 0
    ? `${m / 480} ngày làm việc`
    : m >= 60
      ? `${Math.round((m / 60) * 10) / 10} giờ`
      : `${m} phút`;

export default function AddTicketPage() {
  const router = useRouter();
  const query = useQuery();
  const [form, setForm] = useState<SaveTicketDto>({
    customerId: query.get("customerId") ?? "",
    parentTicketId: query.get("parentTicketId") ?? undefined,
    ticketType: "question",
    channel: "phone",
    priority: "normal",
    subject: query.get("subject") ?? "",
  });
  const set = (patch: Partial<SaveTicketDto>) =>
    setForm((f) => ({ ...f, ...patch }));
  const { data: customers } = useCustomerOptions();
  const { data: customer } = customerHooks.useDetail(
    form.customerId || undefined,
  );
  const orders = orderHooks.usePagination(
    form.customerId
      ? { skip: 0, take: 50, where: { customerId: form.customerId } }
      : undefined,
  );
  const { data: products } = useProductOptions();
  const { data: employees } = useEmployeeSelectBox();
  const { data: policies } = useSlaPolicies();
  const policy = policies.find(
    (p) => p.priority === form.priority && p.isActive,
  );
  const { onCreate, isLoading } = ticketHooks.useCreate((res: any) =>
    res?.data?.id
      ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
      : router.back(),
  );

  const select = (
    label: string,
    key: keyof SaveTicketDto,
    options: { id: string; name: string }[],
    required = false,
    placeholder = "—",
  ) => (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {required && " *"}
      </Label>
      <select
        className={sel}
        value={(form[key] as string) ?? ""}
        onChange={(e) => set({ [key]: e.target.value || undefined } as any)}
      >
        {!required && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tiếp nhận yêu cầu</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>Khách hàng *</Label>
              <select
                className={sel}
                value={form.customerId}
                onChange={(e) =>
                  set({
                    customerId: e.target.value,
                    contactId: undefined,
                    salesOrderId: undefined,
                  })
                }
              >
                <option value="">— Chọn khách hàng —</option>
                {customers.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            {select(
              "Người liên hệ",
              "contactId",
              (customer?.contacts ?? []).map((c) => ({
                id: c.id,
                name: c.fullName,
              })),
            )}
            {select(
              "Đơn hàng liên quan",
              "salesOrderId",
              orders.data.map((o) => ({ id: o.id, name: o.code })),
            )}
            {select(
              "Loại yêu cầu",
              "ticketType",
              toFormOptions(TICKET_TYPE),
              true,
            )}
            {select(
              "Kênh tiếp nhận",
              "channel",
              toFormOptions(TICKET_CHANNEL),
              true,
            )}
            {select(
              "Mức ưu tiên",
              "priority",
              toFormOptions(TICKET_PRIORITY),
              true,
            )}
            {select(
              "Sản phẩm",
              "productId",
              products.map((p) => ({ id: p.value, name: p.label })),
            )}
            <div className="flex flex-col gap-1.5">
              <Label>Số sê-ri</Label>
              <Input
                value={form.serialNo ?? ""}
                onChange={(e) => set({ serialNo: e.target.value || undefined })}
              />
            </div>
            {select(
              "Giao cho",
              "assigneeEmployeeId",
              (employees as any[]).map((e) => ({ id: e.value, name: e.label })),
              false,
              "Chưa giao",
            )}
            <div className="flex flex-col gap-1.5">
              <Label>Thời điểm nhận</Label>
              <Input
                type="datetime-local"
                value={form.receivedAt ?? ""}
                onChange={(e) =>
                  set({
                    receivedAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : undefined,
                  })
                }
              />
              <span className="text-xs text-muted-foreground">
                Bỏ trống = bây giờ. Nhập khi ghi lại yêu cầu nhận từ trước.
              </span>
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label>Cam kết áp dụng</Label>
              <div className="rounded-md border bg-muted/40 p-2 text-sm">
                {policy
                  ? `${policy.name}: phản hồi trong ${fmtMin(policy.firstResponseMinutes)}, giải quyết trong ${fmtMin(policy.resolutionMinutes)} (tính theo giờ làm việc)`
                  : "Chưa có cam kết cho mức này"}
              </div>
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-3">
              <Label>Tiêu đề *</Label>
              <Input
                value={form.subject}
                onChange={(e) => set({ subject: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-3">
              <Label>Mô tả</Label>
              <Textarea
                rows={5}
                value={form.description ?? ""}
                onChange={(e) =>
                  set({ description: e.target.value || undefined })
                }
              />
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Hủy
          </Button>
          <Button
            disabled={!form.customerId || !form.subject || isLoading}
            onClick={() => onCreate(form)}
          >
            Tạo phiếu
          </Button>
        </div>
      </div>
    </BaseView>
  );
}
