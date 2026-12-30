import logoUrl from "@/assets/icons/logo.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { CoreLoginButton } from "./CoreLogin";
import { useState } from "react";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth.invalidPassword": "Mật khẩu không đúng",
  "auth.userNotFound": "Tài khoản không tồn tại",
  "Thiếu tokenid trong header":
    "Không thể khởi tạo phiên đăng nhập, vui lòng thử lại",
  "Không thể lấy tokenid từ máy chủ":
    "Không kết nối được máy chủ, vui lòng kiểm tra API",
};

function formatAuthError(message: string) {
  return AUTH_ERROR_MESSAGES[message] || message;
}

/** Minh họa phễu bán hàng: tiềm năng → cơ hội → thắng. */
function PipelineDiagram() {
  const bars = [
    { label: "Tiềm năng", w: 100 },
    { label: "Đủ điều kiện", w: 78 },
    { label: "Đề xuất", w: 58 },
    { label: "Báo giá", w: 42 },
    { label: "Thắng", w: 28 },
  ];
  return (
    <div
      className="flex w-full max-w-125 flex-col gap-2"
      role="img"
      aria-label="Phễu bán hàng"
    >
      {bars.map((b, i) => (
        <div key={b.label} className="flex items-center gap-3">
          <div
            className="h-7 rounded-sm"
            style={{
              width: `${b.w}%`,
              background:
                i === bars.length - 1
                  ? "var(--ball)"
                  : "color-mix(in oklch, var(--line) 25%, transparent)",
            }}
          />
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase opacity-70">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((s) => s.login);
  const { showToast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (!form.username || !form.password) {
      showToast({
        type: "error",
        timeout: 3000,
        message: "Vui lòng điền đầy đủ thông tin đăng nhập.",
        title: "Lỗi đăng nhập",
      });
      return;
    }

    setIsLoading(true);
    try {
      await login({ username: form.username, password: form.password });
    } catch (err: any) {
      showToast({
        type: "error",
        timeout: 3000,
        message:
          err instanceof Error
            ? formatAuthError(err.message)
            : "Đăng nhập thất bại. Vui lòng kiểm tra lại.",
        title: "Lỗi đăng nhập",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen overflow-hidden font-['DM_Sans']"
      style={
        {
          "--court": "#0E4A54",
          "--court-deep": "#082F37",
          "--kitchen": "#123F3A",
          "--ball": "#D7E552",
          "--line": "#EDEBDE",
          "--paper": "#FBFAF6",
          "--ink": "#13201E",
        } as React.CSSProperties
      }
    >
      <style>{`
        @keyframes rally {
          0%   { transform: translate(80px, 100px); }
          25%  { transform: translate(220px, 46px); }
          50%  { transform: translate(360px, 100px); }
          75%  { transform: translate(220px, 154px); }
          100% { transform: translate(80px, 100px); }
        }
        .rally-ball { animation: rally 7s ease-in-out infinite; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) {
          .rally-ball { animation: none; transform: translate(80px, 100px); }
        }
      `}</style>

      <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-(--court) p-16 text-(--line) md:flex">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 20% 15%, var(--kitchen) 0%, transparent 55%), radial-gradient(ellipse at 85% 90%, var(--court-deep) 0%, transparent 60%)",
          }}
        />

        <div className="relative z-10 w-full max-w-125 space-y-12">
          <div className="flex items-center gap-2.5 text-(--ball)">
            <img src={logoUrl} alt="" className="size-9" />
            <span className="font-['Syne'] text-xl font-extrabold tracking-[0.14em] uppercase text-(--line)">
              THOHO CRM
            </span>
          </div>

          <div className="space-y-4">
            <h2 className="font-['Syne'] text-4xl leading-tight font-bold md:text-[2.75rem]">
              Theo sát từng khách hàng,
              <br />
              chốt đơn đúng hẹn
            </h2>
            <p className="max-w-95 text-base leading-relaxed text-(--line)/70">
              Tiềm năng, cơ hội, báo giá, đơn hàng và chăm sóc khách hàng — tất
              cả trong một bảng điều khiển.
            </p>
          </div>

          <PipelineDiagram />

          <div className="flex gap-6 border-t border-(--line)/15 pt-5 text-[11px] font-bold tracking-[0.18em] text-(--line)/50 uppercase">
            <span className="text-(--ball)">Bán hàng</span>
            <span>Khách hàng</span>
            <span>Chăm sóc</span>
            <span>Báo cáo</span>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-center bg-(--paper) p-10 text-(--ink) md:w-120 md:p-12">
        <div className="mx-auto w-full max-w-[384px]">
          <div className="mb-10 flex items-center gap-2.5 text-(--court) md:hidden">
            <img src={logoUrl} alt="" className="size-8" />
            <span className="font-['Syne'] text-base font-extrabold tracking-[0.14em] uppercase">
              THOHO CRM
            </span>
          </div>

          <div className="mb-10">
            <h1 className="mb-2 font-['Syne'] text-3xl font-bold">
              Đăng nhập quản trị
            </h1>
            <p className="text-sm text-(--ink)/60">
              Đăng nhập bằng tài khoản nhân viên để tiếp tục.
            </p>
          </div>

          <form className="space-y-8" onSubmit={handleLogin}>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-extrabold text-(--court) uppercase font-['DM_Sans']">
                Tên đăng nhập
              </label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Nhập tên đăng nhập, mã nhân viên hoặc số điện thoại"
                type="text"
                className={`w-full rounded-none! border-t-0! border-r-0! border-b-[1.5px]! border-l-0! bg-transparent! px-0! py-2! shadow-none! h-auto! transition-colors focus-visible:border-(--court)! focus-visible:ring-0! ${
                  submitted && !form.username
                    ? "border-red-500!"
                    : "border-black/15!"
                }`}
              />
              {submitted && !form.username && (
                <small className="mt-1 text-[12px] text-red-500">
                  Vui lòng nhập tên đăng nhập.
                </small>
              )}
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label className="ml-1 text-sm font-extrabold text-(--court) uppercase font-['DM_Sans']">
                Mật khẩu
              </label>
              <div className="relative w-full">
                <Input
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  type={showPassword ? "text" : "password"}
                  placeholder="Vui lòng nhập mật khẩu"
                  className={`w-full rounded-none! border-t-0! border-r-0! border-b-[1.5px]! border-l-0! bg-transparent! px-0! py-2! shadow-none! h-auto! transition-colors focus-visible:border-(--court)! focus-visible:ring-0! ${
                    submitted && !form.password
                      ? "border-red-500!"
                      : "border-black/15!"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-0 -translate-y-1/2 p-1 text-black/40 hover:text-black/70"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {submitted && !form.password && (
                <small className="mt-1 text-[12px] font-medium text-red-500">
                  Vui lòng nhập mật khẩu.
                </small>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              variant="default"
              className="w-full bg-(--court)! py-2.5! text-sm! font-extrabold! tracking-[0.15em]! text-(--line)! uppercase! hover:bg-(--court-deep)! font-['DM_Sans']!"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                "Đăng nhập"
              )}
            </Button>
            <CoreLoginButton />
          </form>
        </div>
      </div>
    </div>
  );
}
