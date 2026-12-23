import dayjs from "dayjs";

export const formatDateTime = (
  dateInput: string | Date | dayjs.Dayjs | null | undefined,
  format: string = "HH:mm DD/MM/YYYY",
): string => {
  if (!dateInput) return "---";
  const dateObj = dayjs(dateInput);
  if (!dateObj.isValid()) return "Ngày không hợp lệ";
  return dateObj.format(format);
};

export const formatDate = (
  dateInput: string | Date | dayjs.Dayjs | null | undefined,
  format: string = "DD/MM/YYYY",
): string => {
  if (!dateInput) return "---";

  const dateObj = dayjs(dateInput);
  if (!dateObj.isValid()) return "Ngày không hợp lệ";

  return dateObj.format(format);
};

export const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Vừa xong";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
};

export const mondayOf = (value: string | Date | dayjs.Dayjs): dayjs.Dayjs => {
  const date = dayjs(value);
  return date.subtract((date.day() + 6) % 7, "day");
};

export const formatVnd = (value?: number | null): string => {
  if (value == null) return "—";
  return `${Number(value).toLocaleString("vi-VN")} ₫`;
};

export const formatRange = (
  start?: string | Date | dayjs.Dayjs | null,
  end?: string | Date | dayjs.Dayjs | null,
): string => {
  if (!start || !end) return "—";
  return `${formatDate(start, "HH:mm")} – ${formatDate(end, "HH:mm")}`;
};

export function formatVND(val: number | string | null | undefined): string {
  if (val === null || val === undefined || val === "") return "";
  const num =
    typeof val === "string" ? parseInt(val.replace(/\D/g, ""), 10) : val;
  if (isNaN(num)) return "";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseVND(val: string): number | undefined {
  const clean = val.replace(/\D/g, "");
  if (!clean) return undefined;
  const parsed = parseInt(clean, 10);
  return isNaN(parsed) ? undefined : parsed;
}

export const formatISO = (
  dateInput: string | Date | dayjs.Dayjs | null | undefined,
  time?: string,
): string => {
  if (!dateInput) return "";
  if (time) {
    const d = dayjs(dateInput).format("YYYY-MM-DD");
    return dayjs(`${d}T${time}:00+07:00`).toISOString();
  }
  const dateObj = dayjs(dateInput);
  if (!dateObj.isValid()) return "";
  return dateObj.toISOString();
};
