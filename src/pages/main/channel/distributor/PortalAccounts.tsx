import { API, dmy, Field, FormDialog } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import { useAct, useGet } from "@/hooks/_api";
import { Plus } from "lucide-react";
import { useState } from "react";

/** Tài khoản để nhà phân phối hoặc khách tự vào cổng; mật khẩu tạm chỉ hiện một lần. */
export function PortalAccounts({
  customerId,
  path = "distributor-accounts",
  emptyText = "Chưa cấp. Nhà phân phối có tài khoản sẽ tự nhập đơn bán ra, xem tồn, đặt hàng và xem công nợ của mình.",
}: {
  customerId: string;
  path?: "distributor-accounts" | "customer-accounts";
  emptyText?: string;
}) {
  const EP = `${API}/${path}`;
  const { data } = useGet<any>(`${EP}/${customerId}`);
  const [pass, setPass] = useState<any>(null);
  const act = useAct(
    [[`${EP}/${customerId}`]],
    (r) => r?.data?.tempPassword && setPass(r.data),
  );
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  // Khách là nhà phân phối thì cấp ở trang nhà phân phối; vai trò không có quyền thì ẩn.
  if (path === "customer-accounts" && !data?.data) return null;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Tài khoản cổng</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Cấp tài khoản
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        {(data?.data ?? []).map((u: any) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
          >
            <span className="flex items-center gap-2">
              <b>{u.username}</b> cấp ngày {dmy(u.createdDate)}
              <StatusTag
                severity={u.isActive ? "success" : "danger"}
                value={u.isActive ? "Đang dùng" : "Đã khóa"}
              />
            </span>
            <span className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  act.mutate({
                    method: "put",
                    url: `${EP}/${u.id}/reset-password`,
                  })
                }
              >
                Đặt lại mật khẩu
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  act.mutate({ method: "put", url: `${EP}/${u.id}/toggle` })
                }
              >
                {u.isActive ? "Khóa" : "Mở lại"}
              </Button>
            </span>
          </div>
        ))}
        {!data?.data?.length && (
          <p className="text-muted-foreground">{emptyText}</p>
        )}
      </CardContent>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Cấp tài khoản cổng"
        disabled={username.trim().length < 4}
        onSubmit={() =>
          act
            .mutate({
              method: "post",
              url: `${EP}/${customerId}`,
              body: { username: username.trim() },
            })
            .then(() => setUsername(""))
        }
      >
        <Field label="Tên đăng nhập" required hint="Chữ thường, số, từ 4 ký tự">
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Field>
      </FormDialog>
      <FormDialog
        open={!!pass}
        onOpenChange={(o) => !o && setPass(null)}
        title="Mật khẩu tạm"
        description="Chỉ hiện một lần. Người dùng phải đổi khi đăng nhập lần đầu."
      >
        <p className="text-sm">
          Tên đăng nhập: <b>{pass?.username}</b>
        </p>
        <p className="text-sm">
          Mật khẩu: <b className="font-mono">{pass?.tempPassword}</b>
        </p>
      </FormDialog>
    </Card>
  );
}
