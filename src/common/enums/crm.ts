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

export const QUOTATION_STATUS: Record<string, EnumItem> = {
  draft: { code: "draft", name: "Nháp", severity: "secondary" },
  pending: { code: "pending", name: "Chờ duyệt", severity: "warning" },
  approved: { code: "approved", name: "Đã duyệt", severity: "info" },
  sent: { code: "sent", name: "Đã gửi khách", severity: "info" },
  accepted: { code: "accepted", name: "Khách chấp nhận", severity: "success" },
  rejected: { code: "rejected", name: "Khách từ chối", severity: "danger" },
  expired: { code: "expired", name: "Hết hạn", severity: "danger" },
  superseded: {
    code: "superseded",
    name: "Đã thay bằng bản mới",
    severity: "secondary",
  },
};

export const ORDER_STATUS: Record<string, EnumItem> = {
  draft: { code: "draft", name: "Nháp", severity: "secondary" },
  confirmed: { code: "confirmed", name: "Đã xác nhận", severity: "info" },
  in_progress: { code: "in_progress", name: "Đang giao", severity: "info" },
  completed: { code: "completed", name: "Hoàn thành", severity: "success" },
  on_hold: { code: "on_hold", name: "Tạm giữ", severity: "warning" },
  closed: { code: "closed", name: "Đã đóng", severity: "secondary" },
  cancelled: { code: "cancelled", name: "Đã hủy", severity: "danger" },
};

export const DELIVERY_STATUS: Record<string, EnumItem> = {
  none: { code: "none", name: "Chưa giao", severity: "secondary" },
  partial: { code: "partial", name: "Giao một phần", severity: "warning" },
  full: { code: "full", name: "Đã giao đủ", severity: "success" },
};

export const HOLD_REASON: Record<string, EnumItem> = {
  credit_limit: {
    code: "credit_limit",
    name: "Vượt hạn mức nợ",
    severity: "warning",
  },
  overdue: { code: "overdue", name: "Nợ quá hạn", severity: "warning" },
  price_floor: {
    code: "price_floor",
    name: "Dưới giá sàn",
    severity: "warning",
  },
  stock: { code: "stock", name: "Thiếu hàng", severity: "warning" },
};

export const CREDIT_CONTROL: Record<string, EnumItem> = {
  block: { code: "block", name: "Tạm giữ đơn", severity: "danger" },
  warn: { code: "warn", name: "Chỉ cảnh báo", severity: "warning" },
  allow: { code: "allow", name: "Không kiểm tra", severity: "secondary" },
};

export const DUE_BASIS: Record<string, EnumItem> = {
  order_date: {
    code: "order_date",
    name: "Từ ngày đặt hàng",
    severity: "secondary",
  },
  invoice_date: {
    code: "invoice_date",
    name: "Từ ngày hóa đơn",
    severity: "secondary",
  },
  delivery_date: {
    code: "delivery_date",
    name: "Từ ngày giao hàng",
    severity: "secondary",
  },
};

export const PRICE_LIST_STATUS: Record<string, EnumItem> = {
  draft: { code: "draft", name: "Nháp", severity: "secondary" },
  approved: { code: "approved", name: "Đã duyệt", severity: "success" },
  expired: { code: "expired", name: "Hết hiệu lực", severity: "danger" },
};

export const TICKET_STATUS: Record<string, EnumItem> = {
  new: { code: "new", name: "Mới", severity: "info" },
  in_progress: { code: "in_progress", name: "Đang xử lý", severity: "info" },
  waiting_customer: {
    code: "waiting_customer",
    name: "Chờ khách",
    severity: "warning",
  },
  resolved: { code: "resolved", name: "Đã giải quyết", severity: "success" },
  closed: { code: "closed", name: "Đã đóng", severity: "secondary" },
};

export const TICKET_PRIORITY: Record<string, EnumItem> = {
  urgent: { code: "urgent", name: "Khẩn", severity: "danger" },
  high: { code: "high", name: "Cao", severity: "warning" },
  normal: { code: "normal", name: "Thường", severity: "info" },
  low: { code: "low", name: "Thấp", severity: "secondary" },
};

export const TICKET_TYPE: Record<string, EnumItem> = {
  question: { code: "question", name: "Hỏi đáp", severity: "info" },
  complaint: { code: "complaint", name: "Khiếu nại", severity: "danger" },
  technical: { code: "technical", name: "Kỹ thuật", severity: "warning" },
  warranty: { code: "warranty", name: "Bảo hành", severity: "info" },
  return: { code: "return", name: "Đổi trả", severity: "warning" },
  data_request: {
    code: "data_request",
    name: "Yêu cầu dữ liệu cá nhân",
    severity: "violet",
  },
};

export const TICKET_CHANNEL: Record<string, EnumItem> = {
  phone: { code: "phone", name: "Điện thoại", severity: "secondary" },
  email: { code: "email", name: "Email", severity: "secondary" },
  chat: { code: "chat", name: "Chat", severity: "secondary" },
  portal: { code: "portal", name: "Cổng khách hàng", severity: "secondary" },
  visit: { code: "visit", name: "Tại quầy", severity: "secondary" },
};

export const SLA_STATE: Record<string, EnumItem> = {
  ok: { code: "ok", name: "Trong hạn", severity: "success" },
  warning: { code: "warning", name: "Sắp hết hạn", severity: "warning" },
  breached: { code: "breached", name: "Quá hạn", severity: "danger" },
  paused: { code: "paused", name: "Tạm dừng", severity: "secondary" },
  met: { code: "met", name: "Đạt", severity: "success" },
  missed: { code: "missed", name: "Trễ", severity: "danger" },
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
  quotationStatus: toOptions(QUOTATION_STATUS),
  orderStatus: toOptions(ORDER_STATUS),
  deliveryStatus: toOptions(DELIVERY_STATUS),
  priceListStatus: toOptions(PRICE_LIST_STATUS),
  creditControl: toOptions(CREDIT_CONTROL),
  ticketStatus: toOptions(TICKET_STATUS),
  ticketPriority: toOptions(TICKET_PRIORITY),
  ticketType: toOptions(TICKET_TYPE),
  ticketChannel: toOptions(TICKET_CHANNEL),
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

// ---------- CRM-07: dữ liệu cá nhân ----------
const e = (rows: [string, string, Severity][]): Record<string, EnumItem> =>
  Object.fromEntries(
    rows.map(([code, name, severity]) => [code, { code, name, severity }]),
  );

export const SUBJECT_TYPE = e([
  ["customer", "Khách hàng", "info"],
  ["contact", "Người liên hệ", "secondary"],
  ["lead", "Tiềm năng", "violet"],
]);
export const MSG_CHANNEL = e([
  ["sms", "Tin nhắn SMS", "info"],
  ["call", "Gọi điện", "warning"],
  ["email", "Email", "secondary"],
  ["zalo", "Zalo", "violet"],
]);
export const PURPOSE = e([
  ["marketing", "Quảng cáo", "warning"],
  ["service", "Phục vụ giao dịch", "info"],
]);
export const CONSENT_STATUS = e([
  ["granted", "Đã đồng ý", "success"],
  ["revoked", "Đã rút", "danger"],
]);
export const CONSENT_SOURCE = e([
  ["web_form", "Biểu mẫu web", "secondary"],
  ["phone", "Điện thoại", "secondary"],
  ["paper", "Giấy tờ ký", "secondary"],
  ["in_store", "Tại cửa hàng", "secondary"],
  ["app", "Ứng dụng", "secondary"],
  ["email_reply", "Trả lời email", "secondary"],
  ["import", "Nhập từ tệp", "secondary"],
  ["data_request", "Yêu cầu dữ liệu", "secondary"],
]);
export const DNC_SOURCE = e([
  ["national_registry", "Danh sách quốc gia", "info"],
  ["customer_request", "Khách yêu cầu", "warning"],
  ["internal", "Nội bộ", "secondary"],
]);
export const BLOCK_REASON = e([
  ["no_address", "Chưa có số/email", "secondary"],
  ["revoked", "Đã rút đồng ý", "danger"],
  ["no_consent", "Chưa đồng ý", "danger"],
  ["do_not_contact", "Danh sách không quảng cáo", "danger"],
  ["open_complaint", "Đang khiếu nại", "warning"],
  ["outside_hours", "Ngoài khung giờ", "warning"],
  ["limit_24h", "Đủ số tin 24 giờ", "warning"],
  ["not_found", "Không còn hồ sơ", "secondary"],
]);
export const MESSAGE_STATUS = e([
  ["sent", "Đã gửi", "success"],
  ["blocked", "Bị chặn", "danger"],
]);
export const CAMPAIGN_STATUS = e([
  ["draft", "Nháp", "secondary"],
  ["running", "Đang chạy", "info"],
  ["completed", "Đã xong", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const MEMBER_STATUS = e([
  ["pending", "Chờ gửi", "warning"],
  ["sent", "Đã gửi", "success"],
  ["blocked", "Bị chặn", "danger"],
  ["opted_out", "Đã rút đồng ý", "secondary"],
]);
export const DSR_TYPE = e([
  ["withdraw", "Rút đồng ý", "warning"],
  ["restrict", "Hạn chế xử lý", "warning"],
  ["object", "Phản đối xử lý", "warning"],
  ["access", "Xem dữ liệu", "info"],
  ["correct", "Sửa dữ liệu", "info"],
  ["copy", "Nhận bản sao", "info"],
  ["delete", "Xóa dữ liệu", "danger"],
]);
export const DSR_STATUS = e([
  ["new", "Mới nhận", "warning"],
  ["acknowledged", "Đã phản hồi", "info"],
  ["completed", "Đã xong", "success"],
  ["rejected", "Từ chối", "danger"],
]);

// ---------- CRM-08: kênh bán ----------
export const PAY_METHOD = e([
  ["cash", "Tiền mặt", "success"],
  ["card", "Thẻ", "info"],
  ["qr", "Mã QR", "violet"],
  ["transfer", "Chuyển khoản", "secondary"],
]);
export const SHIFT_STATUS = e([
  ["open", "Đang mở", "info"],
  ["closed", "Chờ duyệt", "warning"],
  ["approved", "Đã duyệt", "success"],
]);
export const POS_SALE_TYPE = e([
  ["sale", "Bán", "success"],
  ["return", "Trả hàng", "warning"],
]);
export const PLATFORM = e([
  ["shopee", "Shopee", "warning"],
  ["lazada", "Lazada", "info"],
  ["tiktok", "TikTok Shop", "secondary"],
  ["tiki", "Tiki", "info"],
]);
export const MP_STATUS = e([
  ["unpaid", "Chưa thanh toán", "secondary"],
  ["new", "Mới", "info"],
  ["ready_to_ship", "Chờ giao vận chuyển", "info"],
  ["shipped", "Đang giao", "info"],
  ["delivered", "Đã giao", "success"],
  ["failed_delivery", "Giao thất bại", "danger"],
  ["returning", "Đang hoàn", "warning"],
  ["returned", "Đã hoàn về kho", "secondary"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const MATCH_STATUS = e([
  ["matched", "Khớp", "success"],
  ["amount_mismatch", "Lệch giá trị bán", "danger"],
  ["net_mismatch", "Lệch tiền nhận", "danger"],
  ["order_not_found", "Không có đơn", "danger"],
  ["not_delivered", "Đơn chưa giao", "warning"],
]);
export const STOCK_POLICY = e([
  ["warn", "Cảnh báo", "warning"],
  ["block", "Chặn", "danger"],
]);
export const DIST_ORDER_STATUS = e([
  ["draft", "Nháp", "secondary"],
  ["confirmed", "Đã xác nhận", "info"],
  ["delivered", "Đã giao", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const MOVE_TYPE = e([
  ["opening", "Tồn đầu kỳ", "secondary"],
  ["sell_in", "Nhập từ công ty", "info"],
  ["return_to_company", "Trả công ty", "warning"],
  ["sell_out", "Bán ra", "success"],
  ["outlet_return", "Điểm bán trả", "warning"],
  ["adjustment", "Kiểm kê", "danger"],
]);
// ---------- CRM-09..13 ----------
export const CONTRACT_STATUS = e([
  ["draft", "Nháp", "secondary"],
  ["legal_review", "Đang rà pháp lý", "warning"],
  ["signed", "Đã ký", "success"],
  ["expired", "Hết hạn", "secondary"],
  ["terminated", "Chấm dứt", "danger"],
]);
export const CONTRACT_TYPE = e([
  ["single", "Hợp đồng lẻ", "info"],
  ["framework", "Hợp đồng khung", "violet"],
]);
export const INVOICE_STATUS = e([
  ["requested", "Chờ ghi số", "warning"],
  ["issued", "Chưa thu", "info"],
  ["partially_paid", "Thu một phần", "violet"],
  ["paid", "Đã thu đủ", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const MP_CONNECTION_STATUS = e([
  ["none", "Chưa kết nối", "secondary"],
  ["connected", "Đang kết nối", "success"],
  ["expired", "Hết hạn, cần kết nối lại", "danger"],
]);
export const EINVOICE_STATUS = e([
  ["sending", "Đang gửi", "info"],
  ["issued", "Đã phát hành", "success"],
  ["failed", "Bị từ chối", "danger"],
  ["unknown", "Chưa rõ kết quả", "warning"],
]);
export const BANK_TX_STATUS = e([
  ["new", "Chờ xử lý", "warning"],
  ["matched", "Đã thành phiếu thu", "success"],
  ["ignored", "Bỏ qua", "secondary"],
]);
export const WMS_EVENT_STATUS = e([
  ["waiting", "Chờ gửi", "warning"],
  ["failed", "Lỗi, sẽ thử lại", "danger"],
  ["done", "Xong", "success"],
  ["skipped", "Bỏ qua", "secondary"],
]);
export const WMS_EVENT_TYPE = e([
  ["customer.saved", "Khách hàng", "info"],
  ["sales_order.confirmed", "Đơn xác nhận", "info"],
  ["sales_order.closed", "Đơn hủy hoặc đóng", "warning"],
  ["sales_return.approved", "Phiếu trả đã duyệt", "info"],
  ["sales_return.cancelled", "Hủy phiếu trả", "warning"],
  ["pos_sale.completed", "Bán tại quầy", "info"],
  ["pos_sale.returned", "Trả tại quầy", "info"],
  ["product.saved", "Hàng hóa", "info"],
  ["stock.available_changed", "Tồn bán được", "info"],
  ["reservation.changed", "Giữ hàng", "info"],
  ["goods_issue.posted", "Xuất kho", "success"],
  ["goods_issue.reversed", "Đảo phiếu xuất", "warning"],
  ["return_receipt.posted", "Nhận hàng trả", "success"],
]);
export const MATCH_CONFIDENCE = e([
  ["high", "Khớp chắc", "success"],
  ["medium", "Có thể khớp", "info"],
  ["low", "Cần kiểm tra", "warning"],
]);
export const INVOICE_KIND = e([
  ["invoice", "Hóa đơn", "info"],
  ["credit_note", "Hóa đơn giảm", "warning"],
]);
export const INVOICE_ADJUSTMENT = e([
  ["decrease", "Điều chỉnh giảm", "warning"],
  ["increase", "Điều chỉnh tăng", "violet"],
  ["info", "Điều chỉnh thông tin", "secondary"],
  ["replace", "Thay thế", "info"],
]);
export const PAYMENT_KIND = e([
  ["receipt", "Phiếu thu", "success"],
  ["refund", "Phiếu chi hoàn", "warning"],
]);
export const PAYMENT_METHOD = e([
  ["transfer", "Chuyển khoản", "info"],
  ["cash", "Tiền mặt", "success"],
  ["card", "Thẻ", "secondary"],
  ["offset", "Bù trừ", "violet"],
]);
export const PAYMENT_STATUS = e([
  ["posted", "Đã ghi", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const RETURN_STATUS = e([
  ["draft", "Chờ duyệt", "warning"],
  ["approved", "Đã duyệt", "info"],
  ["received", "Kho đã nhận", "violet"],
  ["completed", "Hoàn tất", "success"],
  ["rejected", "Từ chối", "danger"],
]);
export const RETURN_RESOLUTION = e([
  ["offset_debt", "Trừ công nợ", "info"],
  ["refund", "Hoàn tiền", "warning"],
  ["exchange", "Đổi hàng", "secondary"],
]);
export const COLLECTION_NOTE = e([
  ["call", "Gọi điện", "info"],
  ["meeting", "Gặp trực tiếp", "secondary"],
  ["reminder", "Gửi nhắc", "warning"],
  ["escalate", "Báo cấp trên", "danger"],
  ["auto", "Hệ thống tự nhắc", "secondary"],
]);
export const ACTIVITY_TYPE = e([
  ["call", "Gọi điện", "info"],
  ["meeting", "Gặp mặt", "violet"],
  ["task", "Việc cần làm", "secondary"],
  ["email", "Email", "secondary"],
  ["visit", "Ghé thăm", "success"],
]);
export const ACTIVITY_STATUS = e([
  ["planned", "Chưa làm", "warning"],
  ["done", "Đã xong", "success"],
  ["cancelled", "Đã hủy", "danger"],
]);
export const PRIORITY = e([
  ["low", "Thấp", "secondary"],
  ["normal", "Thường", "info"],
  ["high", "Cao", "danger"],
]);
export const RFM_SEGMENT = e([
  ["best", "Khách tốt nhất", "success"],
  ["new", "Khách mới", "info"],
  ["regular", "Khách thường", "secondary"],
  ["at_risk", "Có nguy cơ rời", "warning"],
  ["dormant", "Ngủ đông", "danger"],
]);
export const LOYALTY_TYPE = e([
  ["earn", "Cộng điểm", "success"],
  ["redeem", "Đổi điểm", "info"],
  ["reverse", "Trừ do trả hàng", "warning"],
  ["expire", "Hết hạn", "secondary"],
  ["adjust", "Điều chỉnh", "violet"],
]);
export const COMMISSION_PERIOD_STATUS = e([
  ["open", "Đang tạm tính", "secondary"],
  ["locked", "Đã khóa, chờ xác nhận", "warning"],
  ["approved", "Đã duyệt", "success"],
  ["exported", "Đã chuyển lương", "info"],
]);
export const COMMISSION_ENTRY_STATUS = e([
  ["pending", "Chờ xác nhận", "warning"],
  ["confirmed", "Đã xác nhận", "success"],
  ["disputed", "Khiếu nại", "danger"],
]);
export const TARGET_METRIC = e([
  ["booked", "Doanh số chốt", "info"],
  ["revenue", "Doanh thu", "success"],
  ["collection", "Tiền thu", "violet"],
]);
export const ROUTE_WEEKDAYS: [number, string][] = [
  [1, "T2"],
  [2, "T3"],
  [3, "T4"],
  [4, "T5"],
  [5, "T6"],
  [6, "T7"],
  [7, "CN"],
];
export const LEAD_SIGNAL = e([
  ["target_industry", "Đúng ngành mục tiêu", "success"],
  ["decision_maker", "Là người quyết định", "success"],
  ["quote_requested", "Đã xin báo giá", "success"],
  ["timeline_3m", "Cần mua trong 3 tháng", "success"],
  ["no_response_3", "Ba lần liên hệ không phản hồi", "warning"],
  ["bad_contact", "Số hoặc email sai", "danger"],
]);
export const ASSIGN_METHOD = e([
  ["round_robin", "Xoay vòng", "info"],
  ["least_busy", "Người ít việc nhất", "success"],
]);
export const MERGE_STATUS = e([
  ["pending", "Chờ duyệt", "warning"],
  ["approved", "Đã gộp", "success"],
  ["rejected", "Từ chối", "danger"],
]);
export const CLAIM_STATUS = e([
  ["received", "Đã nhận", "info"],
  ["in_repair", "Đang sửa", "warning"],
  ["ready", "Sửa xong", "success"],
  ["returned", "Đã trả khách", "secondary"],
  ["rejected", "Từ chối bảo hành", "danger"],
]);
export const CALL_DIRECTION = e([
  ["inbound", "Gọi đến", "info"],
  ["outbound", "Gọi đi", "violet"],
]);
export const CALL_STATUS = e([
  ["ringing", "Đang đổ chuông", "warning"],
  ["in_progress", "Đang nói chuyện", "info"],
  ["completed", "Đã nói chuyện", "success"],
  ["missed", "Nhỡ", "danger"],
  ["no_answer", "Không nghe máy", "secondary"],
  ["failed", "Lỗi", "danger"],
]);
export const CALL_OUTCOME = e([
  ["reached", "Gặp", "success"],
  ["no_answer", "Không nghe", "secondary"],
  ["wrong_number", "Sai số", "warning"],
  ["callback", "Hẹn gọi lại", "info"],
  ["refused", "Từ chối", "danger"],
]);
export const CALL_PRESENCE = e([
  ["available", "Sẵn sàng", "success"],
  ["busy", "Bận", "warning"],
  ["offline", "Nghỉ", "secondary"],
]);
export const CALL_PURPOSE = e([
  ["sales", "Bán hàng", "info"],
  ["service", "Chăm sóc", "success"],
]);
export const AUTOMATION_STATUS = e([
  ["draft", "Nháp", "secondary"],
  ["active", "Đang chạy", "success"],
  ["paused", "Tạm dừng", "warning"],
  ["archived", "Đã lưu trữ", "danger"],
]);
export const AUTOMATION_TRIGGER = e([
  ["lead_created", "Có tiềm năng mới", "info"],
  ["first_order", "Mua đơn đầu tiên", "info"],
  ["no_purchase_days", "Lâu chưa mua lại", "info"],
  ["order_delivered", "Sau khi giao hàng", "info"],
  ["contract_expiring", "Hợp đồng sắp hết hạn", "info"],
  ["warranty_expiring", "Bảo hành sắp hết hạn", "info"],
  ["quotation_no_response", "Báo giá chưa phản hồi", "info"],
  ["manual", "Thêm bằng tay", "secondary"],
]);
export const AUTOMATION_EXIT = e([
  ["purchased", "Khách đã mua", "success"],
  ["converted", "Đã chuyển đổi", "success"],
  ["contacted_by_sales", "Nhân viên đã liên hệ", "info"],
  ["score_reached", "Đạt mức điểm", "info"],
]);
export const AUTOMATION_CONDITION = e([
  ["consent", "Đã đồng ý nhận tin qua kênh", "info"],
  ["customer_type", "Loại hình khách", "info"],
  ["customer_group", "Nhóm khách", "info"],
  ["lead_score_min", "Điểm tiềm năng từ", "info"],
]);
export const AUTOMATION_STEP = e([
  ["send", "Gửi tin", "info"],
  ["wait", "Chờ", "secondary"],
  ["task", "Giao việc cho nhân viên", "warning"],
  ["score", "Cộng hoặc trừ điểm tiềm năng", "violet"],
  ["points", "Tặng điểm tích lũy", "success"],
  ["exit", "Kết thúc", "danger"],
]);
export const ENROLL_STATUS = e([
  ["running", "Đang chạy", "info"],
  ["completed", "Đi hết", "success"],
  ["exited", "Đã ra", "secondary"],
]);
export const ENROLL_EXIT: Record<string, string> = {
  purchased: "Khách đã mua",
  converted: "Đã chuyển đổi",
  contacted_by_sales: "Nhân viên đã liên hệ",
  score_reached: "Đạt mức điểm",
  opted_out: "Từ chối nhận tin",
  step: "Kịch bản kết thúc sớm",
  subject_gone: "Hồ sơ không còn",
};
export const AB_METRIC = e([
  ["click_rate", "Tỷ lệ bấm", "info"],
  ["conversion_rate", "Tỷ lệ mua", "success"],
]);
export const ATTRIBUTION_MODEL = e([
  ["first", "Lần chạm đầu", "info"],
  ["last", "Lần chạm cuối", "info"],
  ["even", "Chia đều", "info"],
]);
export const SEND_CHANNEL = e([
  ["email", "Email", "info"],
  ["sms", "SMS", "success"],
  ["zalo", "Zalo", "violet"],
]);
export const opts = toOptions;
