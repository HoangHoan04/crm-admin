import { CrmTag, dmyhm, Field, PromptDialog } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MP_CONNECTION_STATUS } from "@/common/enums";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { DownloadCloud, Plug, Unplug } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.MP_SHOP;

/** Kết nối gian hàng với API của sàn: cấp quyền, kéo đơn, ngắt. */
export default function ConnectionCard({ shopId }: { shopId: string }) {
  const { data, refetch } = useGet<{ data: any }>(EP.CONNECTION(shopId));
  const c = data?.data;
  const [form, setForm] = useState(false);
  const [drop, setDrop] = useState(false);
  const [pulling, setPulling] = useState("");
  const { showToast } = useToast();
  const act = useAct([
    [EP.CONNECTION(shopId)],
    [EP.DETAIL(shopId)],
    [EP.ROOT],
    [API_ENDPOINTS.MP_ORDER.PAGINATION],
    [API_ENDPOINTS.MP_SETTLEMENT.PAGINATION],
  ]);
  if (!c) return null;

  const authorize = async () => {
    // Mở cửa sổ ngay lúc bấm, nếu chờ xong mới mở thì trình duyệt chặn.
    const win = window.open("", "_blank");
    try {
      const r: any = await rootApiService.post(EP.CONNECT_URL(shopId), {});
      if (win) {
        win.opener = null;
        win.location.href = r.data.url;
      } else window.location.href = r.data.url;
    } catch (e: any) {
      win?.close();
      showToast({ type: "error", title: "Lỗi", message: e?.message });
    }
  };
  const connect = () =>
    c.mode === "credentials" ? setForm(true) : authorize();
  const pull = async (url: string) => {
    setPulling(url);
    try {
      await act.mutate({
        method: "post",
        url,
        timeout: 170_000,
      });
    } catch {
      refetch(); // lỗi đã hiện bằng thông báo, đọc lại để thấy trạng thái
    } finally {
      setPulling("");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          Kết nối với sàn
          <CrmTag
            items={MP_CONNECTION_STATUS}
            code={c.connected ? c.status : "none"}
          />
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          {c.connected && c.status === "connected" && (
            <Button
              size="sm"
              onClick={() => pull(EP.PULL(shopId))}
              disabled={!!pulling}
            >
              <DownloadCloud className="size-3.5" />
              {pulling === EP.PULL(shopId) ? "Đang kéo đơn…" : "Kéo đơn ngay"}
            </Button>
          )}
          {c.connected && c.status === "connected" && c.canSettle && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => pull(EP.SETTLEMENTS_PULL(shopId))}
              disabled={!!pulling}
            >
              <DownloadCloud className="size-3.5" />
              {pulling === EP.SETTLEMENTS_PULL(shopId)
                ? "Đang lấy…"
                : "Lấy bảng trả tiền"}
            </Button>
          )}
          <Button
            size="sm"
            variant={
              c.connected && c.status === "connected" ? "outline" : "default"
            }
            onClick={connect}
            disabled={c.missing.length > 0}
          >
            <Plug className="size-3.5" />
            {c.connected ? "Kết nối lại" : "Kết nối"}
          </Button>
          {c.connected && (
            <Button size="sm" variant="outline" onClick={() => setDrop(true)}>
              <Unplug className="size-3.5" /> Ngắt
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        {c.missing.length > 0 && (
          <p className="text-amber-700">
            Máy chủ chưa đặt: {c.missing.join(", ")}. Đặt xong và khởi động lại
            API thì kết nối được.
          </p>
        )}
        {!c.connected && (
          <p className="text-muted-foreground">
            {c.mode === "oauth" ? (
              <>
                Bấm Kết nối, đăng nhập tài khoản người bán và đồng ý. Địa chỉ
                nhận kết quả cần khai với sàn: <code>{c.callbackUrl}</code>
              </>
            ) : (
              "Nhập mã ứng dụng của gian hàng do sàn cấp."
            )}
          </p>
        )}
        {c.connected && (
          <>
            <div className="text-muted-foreground">
              Mã gian hàng thật {c.externalShopId ?? "—"} · kéo đơn lần cuối{" "}
              {c.lastPullAt ? dmyhm(c.lastPullAt) : "chưa có"}
              {!c.lastPullAt && " (lần đầu lấy đơn 7 ngày gần nhất)"}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!c.autoPull}
                onChange={(e) =>
                  act.mutate({
                    method: "put",
                    url: EP.CONNECTION(shopId),
                    body: { autoPull: e.target.checked },
                  })
                }
              />
              Tự kéo đơn 10 phút một lần
            </label>
            {c.canSettle ? (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!!c.autoSettle}
                  onChange={(e) =>
                    act.mutate({
                      method: "put",
                      url: EP.CONNECTION(shopId),
                      body: {
                        autoPull: !!c.autoPull,
                        autoSettle: e.target.checked,
                      },
                    })
                  }
                />
                Tự lấy bảng sàn trả tiền và đối soát mỗi sáng
                <span className="text-muted-foreground">
                  · lần cuối{" "}
                  {c.lastSettleAt ? dmyhm(c.lastSettleAt) : "chưa có"}
                </span>
              </label>
            ) : (
              <p className="text-muted-foreground">
                Sàn này không cho lấy bảng trả tiền tự động, kế toán nhập ở phần
                Đối soát sàn.
              </p>
            )}
            {c.wmsEnabled && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!!c.autoPushStock}
                  onChange={(e) =>
                    act.mutate({
                      method: "put",
                      url: EP.CONNECTION(shopId),
                      body: {
                        autoPull: !!c.autoPull,
                        autoPushStock: e.target.checked,
                      },
                    })
                  }
                />
                Tự đẩy tồn từ Kho vận khi số thay đổi
                <span className="text-muted-foreground">
                  · lần cuối{" "}
                  {c.lastStockPushAt ? dmyhm(c.lastStockPushAt) : "chưa có"}
                </span>
              </label>
            )}
          </>
        )}
        {c.settleError && (
          <Field label="Lỗi khi lấy bảng trả tiền">
            <p className="text-red-600">{c.settleError}</p>
          </Field>
        )}
        {c.lastError && c.lastError !== c.settleError && (
          <Field label="Lỗi gần nhất">
            <p className="text-red-600">{c.lastError}</p>
          </Field>
        )}
      </CardContent>
      {form && (
        <PromptDialog
          open
          onOpenChange={() => {
            setForm(false);
            refetch();
          }}
          title="Kết nối gian hàng"
          description="Mã ứng dụng lấy ở trang nhà phát triển của sàn, được mã hóa trước khi lưu."
          submitText="Kết nối"
          fields={[
            {
              name: "clientId",
              label: "Mã ứng dụng (Client ID)",
              type: "text",
              required: true,
            },
            {
              name: "clientSecret",
              label: "Khóa bí mật (Client Secret)",
              type: "text",
              required: true,
            },
          ]}
          onSubmit={(v) =>
            act.mutate({ method: "post", url: EP.CONNECT(shopId), body: v })
          }
        />
      )}
      {drop && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setDrop(false)}
          title="Ngắt kết nối gian hàng?"
          description="CRM xóa mã truy cập và ngừng kéo đơn. Đơn đã kéo về vẫn còn. Muốn nối lại thì phải cấp quyền lại."
          submitText="Ngắt kết nối"
          fields={[]}
          onSubmit={() =>
            act.mutate({ method: "delete", url: EP.CONNECTION(shopId) })
          }
        />
      )}
    </Card>
  );
}
