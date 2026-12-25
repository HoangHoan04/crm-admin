import { API } from "@/components/crm";

export const PORTAL = `${API}/portal`;
export type PortalTab = "sell" | "stock" | "buy" | "money";
export const CRM_PORTAL_TABS: [PortalTab, string][] = [
  ["sell", "Đơn bán ra"],
  ["stock", "Tồn kho"],
  ["buy", "Đặt hàng công ty"],
  ["money", "Đơn mua và hóa đơn"],
];
