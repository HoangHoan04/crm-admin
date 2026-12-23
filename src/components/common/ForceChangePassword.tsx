import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services";
import { useAuthStore, useUser } from "@/store/authStore";
import { useState } from "react";

/** Nhân viên dùng mật khẩu tạm phải đổi mật khẩu trước khi làm việc. */
export default function ForceChangePassword() {
  const user = useUser();
  const refresh = useAuthStore((s) => s.refreshUserInfo);
  const logout = useAuthStore((s) => s.logout);
  const [f, setF] = useState({ cur: "", next: "", again: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!user?.mustChangePassword) return null;
  const weak =
    f.next.length < 8 || !/[A-Za-z]/.test(f.next) || !/\d/.test(f.next);
  const submit = async () => {
    setErr(null);
    if (weak) return setErr("Mật khẩu mới tối thiểu 8 ký tự, có cả chữ và số.");
    if (f.next !== f.again) return setErr("Hai lần nhập không khớp.");
    setBusy(true);
    try {
      await authService.updatePassword({
        currentPassword: f.cur,
        newPassword: f.next,
      });
      await refresh();
    } catch (e: any) {
      setErr(e?.message ?? "Không đổi được mật khẩu");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm rounded-lg bg-background p-5 shadow-xl">
        <h2 className="mb-1 text-lg font-semibold">Đổi mật khẩu</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu mới để tiếp tục.
        </p>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Mật khẩu tạm</Label>
            <Input
              type="password"
              value={f.cur}
              onChange={(e) => setF({ ...f, cur: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Mật khẩu mới</Label>
            <Input
              type="password"
              value={f.next}
              onChange={(e) => setF({ ...f, next: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Nhập lại</Label>
            <Input
              type="password"
              value={f.again}
              onChange={(e) => setF({ ...f, again: e.target.value })}
            />
          </div>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <div className="flex justify-between">
            <Button variant="ghost" onClick={logout}>
              Đăng xuất
            </Button>
            <Button disabled={busy || !f.cur || !f.next} onClick={submit}>
              Đổi mật khẩu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
