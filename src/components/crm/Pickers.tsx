import rootApiService from "@/services/api.service";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { NativeSelect } from "./FormBits";

export const API = "/api/admin";

/** Chọn nhân viên từ danh sách nhân viên. */
export function EmployeeSelect({
  value,
  onChange,
  placeholder = "Chọn nhân viên",
}: {
  value?: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const q = useQuery<any[]>({
    queryKey: ["employee-select"],
    queryFn: () => rootApiService.get(`${API}/employees/select-box`),
  });
  return (
    <NativeSelect
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      options={(q.data ?? []).map((e) => ({
        value: e.value,
        label: `${e.code ?? ""} - ${e.label}`,
      }))}
    />
  );
}

/** Tải tệp do API trả về: nội dung base64 (xlsx) hoặc văn bản (CSV). */
export function downloadFile(d: {
  filename: string;
  content: string;
  encoding?: string;
  mimeType?: string;
}) {
  if (d.encoding !== "base64") return downloadText(d.filename, d.content);
  const bytes = Uint8Array.from(atob(d.content), (c) => c.charCodeAt(0));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([bytes], {
      type:
        d.mimeType ??
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
  a.download = d.filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Tải tệp văn bản (CSV) do API trả về dạng { filename, content }. */
export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const thisMonth = () => dayjs().format("YYYY-MM");
export const today = () => dayjs().format("YYYY-MM-DD");
export const monthStart = () => `${thisMonth()}-01`;

/** Chọn từ danh sách { value, label } của một địa chỉ select-box. */
export function RemoteSelect({
  url,
  value,
  onChange,
  placeholder,
}: {
  url: string;
  value?: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const q = useQuery<any[]>({
    queryKey: [url],
    queryFn: () => rootApiService.get(url),
  });
  return (
    <NativeSelect
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      options={(q.data ?? []).map((x) => ({ value: x.value, label: x.label }))}
    />
  );
}
