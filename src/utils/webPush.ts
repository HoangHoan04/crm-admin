import rootApiService from "@/services/api.service";

const EP = "/api/admin/notifications/web-push";
export type PushState = "unsupported" | "off-server" | "denied" | "on" | "off";

const supported = () =>
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

const keyBytes = (k: string) => {
  const s = atob(k.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};
const serverKey = async () =>
  ((await rootApiService.get<any>(`${EP}/key`))?.data as string | null) ?? null;
const current = async () => {
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
};

export async function pushState(): Promise<PushState> {
  if (!supported()) return "unsupported";
  if (!(await serverKey())) return "off-server";
  if (Notification.permission === "denied") return "denied";
  return Notification.permission === "granted" && (await current())
    ? "on"
    : "off";
}

/** Phải gọi từ một lần bấm của người dùng, trình duyệt mới cho hỏi quyền. */
export async function enablePush(): Promise<PushState> {
  if ((await Notification.requestPermission()) !== "granted")
    return Notification.permission === "denied" ? "denied" : "off";
  const key = await serverKey();
  if (!key) return "off-server";
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  // Đăng ký cũ có thể gắn với khóa máy chủ đã đổi.
  await (await reg.pushManager.getSubscription())?.unsubscribe();
  const s = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(key),
  });
  const j = s.toJSON();
  await rootApiService.post(EP, {
    endpoint: j.endpoint,
    p256dh: j.keys?.p256dh,
    auth: j.keys?.auth,
  });
  return "on";
}

/** Tắt trên máy này; cũng gọi khi đăng xuất để người dùng sau không nhận tin của người trước. */
export async function disablePush() {
  if (!supported()) return;
  const s = await current();
  if (!s) return;
  await rootApiService
    .post(`${EP}/remove`, { endpoint: s.endpoint })
    .catch(() => {});
  await s.unsubscribe();
}
