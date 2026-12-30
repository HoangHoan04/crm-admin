// Nhận thông báo đẩy của CRM khi không mở trang (K-03). Không lưu trang ngoại tuyến.
self.addEventListener("push", (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch {
    d = { title: "THOHO CRM" };
  }
  event.waitUntil(
    self.registration.showNotification(d.title || "THOHO CRM", {
      body: d.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: d.id,
      data: { id: d.id, refType: d.refType, refId: d.refId },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  const q = new URLSearchParams();
  if (d.refType) q.set("ref", d.refType);
  if (d.refId) q.set("id", d.refId);
  if (d.id) q.set("notice", d.id);
  // Trang tự chuyển tới đúng hồ sơ từ các tham số này.
  const url = `/?${q}`;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((tabs) =>
        tabs.length
          ? tabs[0].focus().then((t) => t.postMessage({ type: "notice", ...d }))
          : self.clients.openWindow(url),
      ),
  );
});
