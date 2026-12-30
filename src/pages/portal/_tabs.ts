import { API } from "@/components/crm";

/** Phần dành riêng cho nhà phân phối. */
export const PORTAL = `${API}/portal`;
/** Phần chung cho mọi khách (K-14). */
export const CUSTOMER_PORTAL = `${API}/customer-portal`;
export type PortalTab =
  | "sell"
  | "stock"
  | "buy"
  | "money"
  | "orders"
  | "invoices"
  | "warranty"
  | "support";
const COMMON: [PortalTab, string][] = [
  ["warranty", "Bảo hành"],
  ["support", "Yêu cầu hỗ trợ"],
];
export const DISTRIBUTOR_TABS: [PortalTab, string][] = [
  ["sell", "Đơn bán ra"],
  ["stock", "Tồn kho"],
  ["buy", "Đặt hàng công ty"],
  ["money", "Đơn mua và hóa đơn"],
  ...COMMON,
];
export const CUSTOMER_TABS: [PortalTab, string][] = [
  ["orders", "Đơn hàng"],
  ["invoices", "Hóa đơn và công nợ"],
  ...COMMON,
];
