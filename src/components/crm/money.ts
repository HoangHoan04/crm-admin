import dayjs from "dayjs";

export const money = (v?: number | string | null) =>
  v === null || v === undefined || v === ""
    ? "—"
    : new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(
        Number(v),
      ) + " ₫";

export const shortMoney = (v?: number | string | null) => {
  const n = Number(v || 0);
  if (Math.abs(n) >= 1e9)
    return `${(n / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tỷ`;
  if (Math.abs(n) >= 1e6)
    return `${(n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  return n.toLocaleString("vi-VN");
};

export const percent = (v?: number | string | null) =>
  v === null || v === undefined
    ? "—"
    : `${Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%`;

export const ymd = (v?: unknown) =>
  v ? dayjs(v as string).format("YYYY-MM-DD") : undefined;
export const dmy = (v?: unknown) =>
  v ? dayjs(v as string).format("DD/MM/YYYY") : "—";
export const dmyhm = (v?: unknown) =>
  v ? dayjs(v as string).format("DD/MM/YYYY HH:mm") : "—";
