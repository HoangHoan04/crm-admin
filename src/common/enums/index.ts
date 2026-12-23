export const enumData = {
  PAGE: {
    PAGEINDEX: 1,
    PAGESIZE: 10,
    PAGESIZE_MAX: 1000000,
    LST_PAGESIZE: [10, 20, 50, 100],
    TOTAL: 0,
  },
  maxSizeUpload: 5 * 1024 * 1024,

  STATUS_FILTER: {
    ACTIVE: { code: "ACTIVE", name: "Đang hoạt động", value: false },
    INACTIVE: { code: "INACTIVE", name: "Ngưng hoạt động", value: true },
    ALL: { code: "ALL", name: "Tất cả", value: null },
  },

  GENDER: {
    MALE: { code: "MALE", name: "Nam" },
    FEMALE: { code: "FEMALE", name: "Nữ" },
    MIXED: { code: "MIXED", name: "Khác" },
  },

  SITE: {
    CUSTOMER: { code: "CUSTOMER", name: "Khách hàng" },
    ADMIN: { code: "ADMIN", name: "Admin" },
  },

  PRICE_LIST_STATUS: {
    FRESHLY_CREATED: {
      code: "FRESHLY_CREATED",
      name: "Mới tạo",
      color: "info",
    },
    WAITING_FOR_APPROVAL: {
      code: "WAITING_FOR_APPROVAL",
      name: "Chờ duyệt",
      color: "warning",
    },
    APPROVED: { code: "APPROVED", name: "Đã duyệt", color: "success" },
    REJECTED: { code: "REJECTED", name: "Từ chối", color: "danger" },
  },

  PAYMENT_STATUS: {
    WAITING_FOR_PAYMENT: {
      code: "new",
      name: "Chờ thanh toán",
      color: "sky",
      severity: "info",
    },
    SUCCESS: {
      code: "success",
      name: "Thành công",
      color: "emerald",
      severity: "success",
    },
    FAILED: {
      code: "failed",
      name: "Thất bại",
      color: "red",
      severity: "danger",
    },
    EXPIRED: {
      code: "expired",
      name: "Hết hạn",
      color: "amber",
      severity: "warning",
    },
    PARTIAL_PAID: {
      code: "partial_paid",
      name: "Thanh toán một phần",
      color: "orange",
      severity: "warning",
    },
    REFUND: {
      code: "refund",
      name: "Đã hoàn tiền",
      color: "purple",
      severity: "secondary",
    },
  },

  BOOKING_TYPE: {
    WALK_IN: { code: "WALK_IN", name: "Vãng lai", color: "sky" },
    FIXED: { code: "FIXED", name: "Cố định", color: "indigo" },
  },

  BOOKING_STATUS: {
    PROCESSING: {
      code: "processing",
      name: "Đang xử lý",
      color: "sky",
      severity: "info",
    },
    APPROVED: {
      code: "approved",
      name: "Đã duyệt",
      color: "blue",
      severity: "info",
    },
    SUCCESS: {
      code: "success",
      name: "Thành công",
      color: "emerald",
      severity: "success",
    },
    CANCELLED: {
      code: "canceled",
      name: "Đã huỷ",
      color: "red",
      severity: "danger",
    },
    REJECTED: {
      code: "reject",
      name: "Từ chối",
      color: "rose",
      severity: "danger",
    },
    EXPIRED: {
      code: "expired",
      name: "Hết hạn",
      color: "amber",
      severity: "warning",
    },
    REFUNDED: {
      code: "refund",
      name: "Đã hoàn tiền",
      color: "purple",
      severity: "secondary",
    },
  },

  COURT_TYPE: {
    OUTDOOR: { code: "OUTDOOR", name: "Ngoài trời" },
    COVERED: { code: "COVERED", name: "Có mái che" },
    CENTRAL_COURTYARD: { code: "CENTRAL_COURTYARD", name: "Sân trung tâm" },
  },

  BANNER_TYPE: {
    HOME: { code: "HOME", name: "Trang chủ" },
    PROMO: { code: "PROMO", name: "Khuyến mãi" },
    POPUP: { code: "POPUP", name: "Popup" },
  },

  BANNER_STATUS: {
    NEW: {
      code: "NEW",
      name: "Mới tạo",
      labelKey: "enum.banner_status.new",
      color: "#3B82F6",
    },
    WAIT_APPROVAL: {
      code: "WAIT_APPROVAL",
      name: "Chờ duyệt",
      labelKey: "enum.banner_status.wait_approval",
      color: "#F97316",
    },
    APPROVED: {
      code: "APPROVED",
      name: "Đã duyệt",
      labelKey: "enum.banner_status.approved",
      color: "#10B981",
    },
    EXPIRED: {
      code: "EXPIRED",
      name: "Hết hạn",
      labelKey: "enum.banner_status.expired",
      color: "#EF4444",
    },
  },

  NEWS_TYPE: {
    NEWS: { code: "NEWS", name: "Tin tức" },
    EVENT: { code: "EVENT", name: "Sự kiện" },
    PROMOTION: { code: "PROMOTION", name: "Khuyến mãi" },
  },

  NEWS_STATUS: {
    NEW: {
      code: "NEW",
      name: "Mới tạo",
      labelKey: "enum.news_status.new",
      color: "#3B82F6",
    },
    WAIT_APPROVAL: {
      code: "WAIT_APPROVAL",
      name: "Chờ duyệt",
      labelKey: "enum.news_status.wait_approval",
      color: "#F97316",
    },
    APPROVED: {
      code: "APPROVED",
      name: "Đã duyệt",
      labelKey: "enum.news_status.approved",
      color: "#10B981",
    },
  },

  VOUCHER_TYPE: {
    BOOKING: { code: "BOOKING", name: "Đặt sân" },
    TOURNAMENT: { code: "TOURNAMENT", name: "Giải đấu" },
  },

  DISCOUNT_TYPE: {
    PERCENT: { code: "PERCENT", name: "Phần trăm" },
    FIXED: { code: "FIXED", name: "Số tiền cố định" },
  },

  APPLICABLE_TYPE: {
    FIXED: { code: "FIXED", name: "Cố định" },
    WALKIN: { code: "WALKIN", name: "Vãng lai" },
  },

  TOURNAMENT_STATUS: {
    DRAFT: { code: "DRAFT", name: "Nháp" },
    OPEN: { code: "OPEN", name: "Mở đăng ký" },
    ONGOING: { code: "ONGOING", name: "Đang diễn ra" },
    FINISHED: { code: "FINISHED", name: "Kết thúc" },
    CANCELED: { code: "CANCELED", name: "Hủy" },
  },

  TOURNAMENT_GENDER: {
    MALE: { code: "MALE", name: "Nam" },
    FEMALE: { code: "FEMALE", name: "Nữ" },
    MIXED: { code: "MIXED", name: "Mix" },
  },

  COMPETITION_TYPE: {
    SINGLES: { code: "SINGLES", name: "Đơn" },
    DOUBLES: { code: "DOUBLES", name: "Đôi" },
    MIXED_DOUBLES: { code: "MIXED_DOUBLES", name: "Đôi nam nữ" },
  },

  DUPR_POINT_TYPE: {
    SINGLES: { code: "SINGLES", name: "Đơn" },
    DOUBLES: { code: "DOUBLES", name: "Đôi" },
  },

  TOURNAMENT_CONTENT_STATUS: {
    DRAFT: { code: "DRAFT", name: "Nháp" },
    OPEN: { code: "OPEN", name: "Mở đăng ký" },
    CLOSED: { code: "CLOSED", name: "Đóng đăng ký" },
    ONGOING: { code: "ONGOING", name: "Đang thi đấu" },
    FINISHED: { code: "FINISHED", name: "Kết thúc" },
  },

  TEAM_STATUS: {
    PENDING: { code: "PENDING", name: "Chờ duyệt" },
    APPROVED: { code: "APPROVED", name: "Đã duyệt" },
    REJECTED: { code: "REJECTED", name: "Từ chối" },
    WITHDRAWN: { code: "WITHDRAWN", name: "Rút lui" },
  },

  SETTING_TAB: {
    GENERAL: { code: "GENERAL", name: "Chung" },
    PAYMENT: { code: "PAYMENT", name: "Thanh toán" },
    BOOKING: { code: "BOOKING", name: "Đặt sân" },
    NOTIFICATION: { code: "NOTIFICATION", name: "Thông báo" },
  },

  FIELD_TYPE: {
    TEXT: { code: "TEXT", name: "Chữ" },
    NUMBER: { code: "NUMBER", name: "Số" },
    BOOLEAN: { code: "BOOLEAN", name: "Đúng/Sai" },
    JSON: { code: "JSON", name: "JSON" },
  },

  FILE_TYPE: {
    GALLERY: { code: "GALLERY", name: "Thư viện ảnh" },
    DIAGRAM: { code: "DIAGRAM", name: "Sơ đồ" },
    LAYOUT: { code: "LAYOUT", name: "Layout" },
    CONTENT_IMAGE: { code: "CONTENT_IMAGE", name: "Ảnh nội dung" },
    POSTER: { code: "POSTER", name: "Poster" },
    OTHER: { code: "OTHER", name: "Khác" },
  },

  CUSTOMER_ORIGIN: {
    REGISTER: { code: "REGISTER", name: "Đăng ký" },
    GOOGLE: { code: "GOOGLE", name: "Google" },
    APPLE: { code: "APPLE", name: "Apple" },
    NORMAL: { code: "NORMAL", name: "Thủ công" },
  },

  COACH_TYPE: {
    HEAD: { code: "head", name: "HLV trưởng" },
    ASSISTANT: { code: "assistant", name: "HLV phụ" },
  },

  YES_NO: {
    YES: { code: true, name: "Có", value: true },
    NO: { code: false, name: "Không", value: false },
  },

  DAY_OF_WEEK: {
    SUN: { code: 0, name: "Chủ nhật" },
    MON: { code: 1, name: "Thứ 2" },
    TUE: { code: 2, name: "Thứ 3" },
    WED: { code: 3, name: "Thứ 4" },
    THU: { code: 4, name: "Thứ 5" },
    FRI: { code: 5, name: "Thứ 6" },
    SAT: { code: 6, name: "Thứ 7" },
  },

  SLOT_TYPE: {
    AVAILABLE: { code: "AVAILABLE", name: "Trống", color: "emerald" },
    WALK_IN: { code: "WALK_IN", name: "Vãng lai", color: "sky" },
    FIXED: { code: "FIXED", name: "Cố định", color: "indigo" },
    EVENT: { code: "EVENT", name: "Sự kiện", color: "violet" },
    SOCIAL: { code: "SOCIAL", name: "Social play", color: "amber" },
    LOCKED: { code: "LOCKED", name: "Khóa / bảo trì", color: "slate" },
    HOLD: { code: "HOLD", name: "Giữ chỗ (15p)", color: "orange" },
    NO_PRICE: { code: "NO_PRICE", name: "Chưa có giá", color: "zinc" },
    OVER_TIME: { code: "OVER_TIME", name: "Đã qua", color: "gray" },
  },

  ACTION_TYPE: {
    CREATE: {
      code: "CREATE",
      name: "Thêm mới",
      type: "ThemMoi",
      color: "green",
    },
    APPROVE: {
      code: "APPROVE",
      name: "Duyệt",
      type: "Duyet",
      color: "emerald",
    },
    ACTIVATE: {
      code: "ACTIVATE",
      name: "Kích hoạt",
      type: "KichHoat",
      color: "teal",
    },
    LOGIN: {
      code: "LOGIN",
      name: "Đăng nhập",
      type: "DangNhap",
      color: "lime",
    },

    UPDATE: {
      code: "UPDATE",
      name: "Cập nhật",
      type: "CapNhat",
      color: "amber",
    },
    EDIT: {
      code: "EDIT",
      name: "Chỉnh sửa",
      type: "ChinhSua",
      color: "orange",
    },

    DELETE: {
      code: "DELETE",
      name: "Xoá bỏ",
      type: "XoaBo",
      color: "red",
    },
    REJECT: {
      code: "REJECT",
      name: "Từ chối",
      type: "TuChoi",
      color: "rose",
    },
    CANCEL: {
      code: "CANCEL",
      name: "Huỷ",
      type: "Huy",
      color: "slate",
    },
    DEACTIVATE: {
      code: "DEACTIVATE",
      name: "Ngưng hoạt động",
      type: "NgungHoatDong",
      color: "gray",
    },
    LOGOUT: {
      code: "LOGOUT",
      name: "Đăng xuất",
      type: "DangXuat",
      color: "zinc",
    },

    SYNC: {
      code: "SYNC",
      name: "Đồng bộ",
      type: "DongBo",
      color: "blue",
    },
    SEND_APPROVE: {
      code: "SEND_APPROVE",
      name: "Gửi duyệt",
      type: "GuiDuyet",
      color: "cyan",
    },
    RESTORE: {
      code: "RESTORE",
      name: "Khôi phục",
      type: "KhoiPhuc",
      color: "sky",
    },
    REGISTER: {
      code: "REGISTER",
      name: "Đăng ký",
      type: "DangKy",
      color: "indigo",
    },

    IMPORT_EXCEL: {
      code: "IMPORT_EXCEL",
      name: "Nhập excel",
      type: "NhapExcel",
      color: "purple",
    },
    UPLOAD_FILE: {
      code: "UPLOAD_FILE",
      name: "Tải file lên",
      type: "TaiFileLen",
      color: "violet",
    },
  },
  DAYS_OF_WEEK: [
    { value: 0, label: "CN", fullName: "Chủ nhật" },
    { value: 1, label: "T2", fullName: "Thứ 2" },
    { value: 2, label: "T3", fullName: "Thứ 3" },
    { value: 3, label: "T4", fullName: "Thứ 4" },
    { value: 4, label: "T5", fullName: "Thứ 5" },
    { value: 5, label: "T6", fullName: "Thứ 6" },
    { value: 6, label: "T7", fullName: "Thứ 7" },
  ] as const,
};

export const { DAYS_OF_WEEK } = enumData;
export const SHORT_WEEKDAYS = DAYS_OF_WEEK.map((d) => d.label);
export const WEEKDAYS = DAYS_OF_WEEK.map((d) => d.fullName);

export const getBookingStatusInfo = (status?: string) => {
  const normalized = status?.toLowerCase();
  const found = Object.values(enumData.BOOKING_STATUS).find(
    (item) => item.code.toLowerCase() === normalized,
  );
  return (
    found || {
      code: status || "",
      name: status || "—",
      color: "gray",
      severity: "secondary",
    }
  );
};

export const getPaymentStatusInfo = (status?: string) => {
  const normalized = status?.toLowerCase();
  const found = Object.values(enumData.PAYMENT_STATUS).find(
    (item) => item.code.toLowerCase() === normalized,
  );
  return (
    found || {
      code: status || "",
      name: status || "—",
      color: "gray",
      severity: "secondary",
    }
  );
};
export * from "./crm";
