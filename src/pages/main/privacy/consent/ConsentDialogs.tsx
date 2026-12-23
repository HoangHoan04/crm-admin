import { CONSENT_SOURCE, MSG_CHANNEL, opts, PURPOSE } from "@/common/enums";
import {
  Field,
  FormDialog,
  NativeSelect,
  SubjectPicker,
} from "@/components/crm";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useEffect, useState } from "react";

const EP = API_ENDPOINTS;
export const CONSENT_INVALIDATE = [
  [EP.CONSENT.PAGINATION],
  [EP.CONSENT.SUMMARY],
  ["/api/admin/consents"],
];
const DEFAULT_TEXT: Record<string, string> = {
  sms: "Tôi đồng ý nhận tin nhắn giới thiệu sản phẩm, khuyến mại qua SMS. Tôi có thể từ chối bất cứ lúc nào bằng cách nhắn TU CHOI hoặc gọi tổng đài.",
  call: "Tôi đồng ý nhận cuộc gọi tư vấn, giới thiệu sản phẩm trong giờ hành chính.",
  email:
    "Tôi đồng ý nhận email giới thiệu sản phẩm, khuyến mại. Mỗi email có đường dẫn để hủy nhận.",
  zalo: "Tôi đồng ý nhận tin giới thiệu sản phẩm, khuyến mại qua Zalo.",
};

/**
 * Ghi nhận hoặc rút đồng ý. Không có ô đánh dấu sẵn: người dùng phải chọn kênh, nguồn và
 * ghi nội dung người đó đã đồng ý (QT-09; Luật 91/2025, Điều 9).
 */
export function ConsentDialog({
  mode,
  open,
  onOpenChange,
  subject,
}: {
  mode: "grant" | "revoke";
  open: boolean;
  onOpenChange: (o: boolean) => void;
  subject?: { type: "customer" | "lead" | "contact"; id: string; name: string };
}) {
  const [type, setType] = useState<"customer" | "lead">("customer");
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [f, setF] = useState({
    channel: "",
    purpose: "marketing",
    source: "",
    consentText: "",
    evidence: "",
  });
  useEffect(() => {
    if (open) {
      setF({
        channel: "",
        purpose: "marketing",
        source: "",
        consentText: "",
        evidence: "",
      });
      setPicked(null);
    }
  }, [open]);
  const act = useAct(CONSENT_INVALIDATE);
  const target = subject
    ? { type: subject.type, id: subject.id }
    : picked
      ? { type, id: picked.id }
      : null;
  const ok =
    mode === "grant"
      ? target && f.channel && f.source && f.consentText.trim()
      : target && f.source;

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "grant" ? "Ghi nhận đồng ý" : "Rút đồng ý"}
      description={
        mode === "grant"
          ? "Chỉ ghi khi người đó đã chủ động đồng ý. Im lặng không phải là đồng ý."
          : "Dừng gửi ngay và gỡ khỏi các chiến dịch đang chờ gửi. Bỏ trống kênh để rút mọi kênh."
      }
      disabled={!ok}
      submitText={mode === "grant" ? "Ghi nhận" : "Rút đồng ý"}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url:
            mode === "grant"
              ? API_ENDPOINTS.CONSENT.GRANT
              : API_ENDPOINTS.CONSENT.REVOKE,
          body: {
            subjectType: target!.type,
            subjectId: target!.id,
            channel: f.channel || undefined,
            purpose: f.purpose,
            source: f.source,
            ...(mode === "grant" ? { consentText: f.consentText.trim() } : {}),
            evidence: f.evidence.trim() || undefined,
          },
        })
      }
    >
      {subject ? (
        <Field label="Người đồng ý">
          <div className="rounded-md border px-3 py-2 text-sm font-medium">
            {subject.name}
          </div>
        </Field>
      ) : (
        <>
          <Field label="Loại">
            <NativeSelect
              value={type}
              onChange={(v) => {
                setType((v || "customer") as "customer" | "lead");
                setPicked(null);
              }}
              options={[
                { label: "Khách hàng", value: "customer" },
                { label: "Tiềm năng", value: "lead" },
              ]}
              placeholder="Khách hàng"
            />
          </Field>
          <Field label="Người" required>
            <SubjectPicker type={type} value={picked} onChange={setPicked} />
          </Field>
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kênh" required={mode === "grant"}>
          <NativeSelect
            value={f.channel}
            onChange={(v) =>
              setF((x) => ({
                ...x,
                channel: v,
                consentText:
                  mode === "grant" && v && !x.consentText
                    ? DEFAULT_TEXT[v]
                    : x.consentText,
              }))
            }
            options={opts(MSG_CHANNEL)}
            placeholder={mode === "grant" ? "Chọn kênh" : "Mọi kênh"}
          />
        </Field>
        <Field label="Mục đích">
          <NativeSelect
            value={f.purpose}
            onChange={(v) => setF({ ...f, purpose: v || "marketing" })}
            options={opts(PURPOSE)}
            placeholder="Quảng cáo"
          />
        </Field>
      </div>
      <Field label="Nguồn" required>
        <NativeSelect
          value={f.source}
          onChange={(v) => setF({ ...f, source: v })}
          options={opts(CONSENT_SOURCE).filter(
            (o) => o.value !== "data_request",
          )}
        />
      </Field>
      {mode === "grant" && (
        <Field
          label="Nội dung người đó đã đồng ý"
          required
          hint="Lưu đúng câu chữ khách đã đọc và đồng ý, để chứng minh khi cần."
        >
          <Textarea
            rows={3}
            value={f.consentText}
            onChange={(e) => setF({ ...f, consentText: e.target.value })}
          />
        </Field>
      )}
      <Field
        label="Bằng chứng"
        hint="Số phiếu đăng ký, mã cuộc gọi ghi âm, tên tệp ảnh chụp…"
      >
        <Input
          value={f.evidence}
          onChange={(e) => setF({ ...f, evidence: e.target.value })}
        />
      </Field>
    </FormDialog>
  );
}
