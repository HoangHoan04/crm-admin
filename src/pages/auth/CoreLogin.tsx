import { Button } from "@/components/ui/button";
import { authService } from "@/services";
import { API_ENDPOINTS, API_ROUTES } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { tokenCache } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const KEY = "core_login_verifier";
const b64url = (b: Uint8Array) =>
  btoa(String.fromCharCode(...b))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

/** Nút đăng nhập một lần. Chưa nối Core thì không hiện gì. */
export function CoreLoginButton() {
  const { showToast } = useToast();
  const { data } = useQuery({
    queryKey: ["core-login-config"],
    queryFn: authService.coreConfig,
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const message = q.get("coreError");
    if (!message) return;
    window.history.replaceState(null, "", "/login");
    showToast({ type: "error", title: "Chưa đăng nhập được", message });
  }, [showToast]);
  if (!data?.enabled) return null;
  return (
    <Button
      type="button"
      variant="outline"
      disabled={busy}
      className="-mt-4 w-full"
      onClick={async () => {
        setBusy(true);
        try {
          // Giữ chuỗi này ở trình duyệt, máy chủ chỉ biết mã băm: vé bị lộ cũng không dùng được ở máy khác.
          const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
          const hash = await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(verifier),
          );
          sessionStorage.setItem(KEY, verifier);
          const q = new URLSearchParams({
            challenge: b64url(new Uint8Array(hash)),
            returnUrl: "/",
          });
          window.location.href = `${API_ROUTES.BASE_URL}${API_ENDPOINTS.AUTH.CORE_START}?${q}`;
        } catch {
          setBusy(false);
          showToast({
            type: "error",
            title: "Lỗi",
            message: "Trang phải chạy HTTPS mới đăng nhập qua Core được.",
          });
        }
      }}
    >
      {busy && <Loader2 className="size-4 animate-spin" />}
      Đăng nhập bằng tài khoản THOHO
    </Button>
  );
}

/** Nơi máy chủ đưa về sau khi Core xác thực xong: đổi vé lấy phiên CRM. */
export default function CoreLoginPage() {
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    const q = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, "", "/login/core");
    const verifier = sessionStorage.getItem(KEY) ?? "";
    sessionStorage.removeItem(KEY);
    const back = q.get("returnUrl") ?? "/";
    authService
      .coreSession(q.get("ticket") ?? "", verifier)
      .then((r) => {
        tokenCache.setAuthData(
          r.accessToken,
          r.refreshToken,
          r.user,
          tokenCache.getTokenId(),
        );
        window.location.replace(/^\/(?![/\\])/.test(back) ? back : "/");
      })
      .catch(() =>
        window.location.replace(
          `/login?coreError=${encodeURIComponent("Phiên đăng nhập đã hết hạn, vui lòng thử lại")}`,
        ),
      );
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" /> Đang đăng nhập…
    </div>
  );
}
