export type Severity =
  "success" | "info" | "warning" | "danger" | "secondary" | "violet";

export interface EnumItem {
  code: string;
  name: string;
  severity: Severity;
}

const toOptions = (items: Record<string, EnumItem>) =>
  Object.values(items).map((i) => ({ label: i.name, value: i.code }));

export const LEAD_STATUS: Record<string, EnumItem> = {
  new: { code: "new", name: "Mới", severity: "info" },
  contacted: { code: "contacted", name: "Đã liên hệ", severity: "secondary" },
  qualified: { code: "qualified", name: "Đủ điều kiện", severity: "success" },
  nurturing: { code: "nurturing", name: "Nuôi dưỡng", severity: "warning" },
  disqualified: { code: "disqualified", name: "Đã loại", severity: "danger" },
  converted: { code: "converted", name: "Đã chuyển đổi", severity: "violet" },
};

export const LEAD_RATING: Record<string, EnumItem> = {
  hot: { code: "hot", name: "Nóng", severity: "danger" },
  warm: { code: "warm", name: "Ấm", severity: "warning" },
  cold: { code: "cold", name: "Lạnh", severity: "info" },
};

export const OPPORTUNITY_STATUS: Record<string, EnumItem> = {
  open: { code: "open", name: "Đang mở", severity: "info" },
  won: { code: "won", name: "Thắng", severity: "success" },
  lost: { code: "lost", name: "Thua", severity: "danger" },
};

export const OPPORTUNITY_TYPE: Record<string, EnumItem> = {
  new: { code: "new", name: "Bán mới", severity: "info" },
  upsell: { code: "upsell", name: "Bán thêm", severity: "success" },
  renewal: { code: "renewal", name: "Gia hạn", severity: "warning" },
};

export const FORECAST_CATEGORY: Record<string, EnumItem> = {
  pipeline: { code: "pipeline", name: "Pipeline", severity: "secondary" },
  best_case: { code: "best_case", name: "Khả năng cao", severity: "info" },
  commit: { code: "commit", name: "Cam kết", severity: "success" },
  omitted: { code: "omitted", name: "Loại khỏi dự báo", severity: "danger" },
};

export const CUSTOMER_TYPE: Record<string, EnumItem> = {
  company: { code: "company", name: "Doanh nghiệp", severity: "info" },
  individual: { code: "individual", name: "Cá nhân", severity: "secondary" },
};

export const CHANNEL_ROLE: Record<string, EnumItem> = {
  direct: { code: "direct", name: "Bán trực tiếp", severity: "info" },
  distributor: {
    code: "distributor",
    name: "Nhà phân phối",
    severity: "warning",
  },
  outlet: { code: "outlet", name: "Điểm bán", severity: "secondary" },
  marketplace_buyer: {
    code: "marketplace_buyer",
    name: "Khách trên sàn",
    severity: "violet",
  },
};

export const BUYING_ROLE: Record<string, EnumItem> = {
  user: { code: "user", name: "Người dùng", severity: "secondary" },
  influencer: { code: "influencer", name: "Người ảnh hưởng", severity: "info" },
  decision_maker: {
    code: "decision_maker",
    name: "Người quyết định",
    severity: "success",
  },
  payer: { code: "payer", name: "Người thanh toán", severity: "warning" },
  other: { code: "other", name: "Khác", severity: "secondary" },
};

export const LEAD_CHANNEL: Record<string, EnumItem> = {
  web: { code: "web", name: "Website", severity: "info" },
  social: { code: "social", name: "Mạng xã hội", severity: "info" },
  phone: { code: "phone", name: "Điện thoại", severity: "info" },
  event: { code: "event", name: "Sự kiện", severity: "info" },
  referral: { code: "referral", name: "Giới thiệu", severity: "info" },
  marketplace: { code: "marketplace", name: "Sàn TMĐT", severity: "info" },
  other: { code: "other", name: "Khác", severity: "secondary" },
};

export const REASON_APPLIES_TO: Record<string, EnumItem> = {
  lead_disqualify: {
    code: "lead_disqualify",
    name: "Loại tiềm năng",
    severity: "warning",
  },
  opportunity_lost: {
    code: "opportunity_lost",
    name: "Thua cơ hội",
    severity: "danger",
  },
  return: { code: "return", name: "Trả hàng", severity: "secondary" },
  ticket_close: {
    code: "ticket_close",
    name: "Đóng yêu cầu hỗ trợ",
    severity: "secondary",
  },
};

export const STAGE_TYPE: Record<string, EnumItem> = {
  open: { code: "open", name: "Đang mở", severity: "info" },
  won: { code: "won", name: "Thắng", severity: "success" },
  lost: { code: "lost", name: "Thua", severity: "danger" },
};

export const ACTIVE_FILTER = [
  { label: "Đang sử dụng", value: true },
  { label: "Ngừng sử dụng", value: false },
];

export const crmOptions = {
  leadStatus: toOptions(LEAD_STATUS),
  leadRating: toOptions(LEAD_RATING),
  opportunityStatus: toOptions(OPPORTUNITY_STATUS),
  opportunityType: toOptions(OPPORTUNITY_TYPE),
  forecastCategory: toOptions(FORECAST_CATEGORY),
  customerType: toOptions(CUSTOMER_TYPE),
  channelRole: toOptions(CHANNEL_ROLE),
  buyingRole: toOptions(BUYING_ROLE),
  leadChannel: toOptions(LEAD_CHANNEL),
  reasonAppliesTo: toOptions(REASON_APPLIES_TO),
  stageType: toOptions(STAGE_TYPE),
};

/** Dùng cho FormCustom (options dạng {id, name}). */
export const toFormOptions = (items: Record<string, EnumItem>) =>
  Object.values(items).map((i) => ({
    id: i.code,
    name: i.name,
    value: i.code,
  }));

export const enumLabel = (
  items: Record<string, EnumItem>,
  code?: string | null,
) => (code && items[code]?.name) || code || "—";
