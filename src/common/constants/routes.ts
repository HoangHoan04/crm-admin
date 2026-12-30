import {
  BarChart3,
  Building2,
  CalendarCheck,
  Wallet,
  ShieldCheck,
  Store,
  Headset,
  Home,
  ListChecks,
  Phone,
  Settings,
  Shield,
  Tags,
  Target,
  Users,
  Workflow,
} from "lucide-react";

export const ROUTES = {
  AUTH: {
    LOGIN: {
      key: "LOGIN",
      label: "Đăng nhập",
      path: "/login",
      isShow: false,
    },
  },

  MAIN: {
    HOME: {
      key: "HOME",
      label: "Tổng quan",
      path: "/",
      icon: Home,
    },

    SALES: {
      key: "SALES",
      label: "Bán hàng",
      icon: Target,
      path: "/sales",
      children: {
        LEAD: {
          key: "LEAD",
          label: "Tiềm năng",
          path: "/sales/leads",
          children: {
            ADD: {
              key: "ADD_LEAD",
              label: "Thêm tiềm năng",
              path: "/sales/leads/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_LEAD",
              label: "Sửa tiềm năng",
              path: "/sales/leads/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_LEAD",
              label: "Chi tiết tiềm năng",
              path: "/sales/leads/detail/:id",
              isShow: false,
            },
          },
        },
        OPPORTUNITY: {
          key: "OPPORTUNITY",
          label: "Cơ hội",
          path: "/sales/opportunities",
          children: {
            ADD: {
              key: "ADD_OPPORTUNITY",
              label: "Thêm cơ hội",
              path: "/sales/opportunities/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_OPPORTUNITY",
              label: "Sửa cơ hội",
              path: "/sales/opportunities/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_OPPORTUNITY",
              label: "Chi tiết cơ hội",
              path: "/sales/opportunities/detail/:id",
              isShow: false,
            },
            PIPELINE: {
              key: "PIPELINE_OPPORTUNITY",
              label: "Bảng cơ hội",
              path: "/sales/opportunities/pipeline",
              isShow: false,
            },
          },
        },
        QUOTATION: {
          key: "QUOTATION",
          label: "Báo giá",
          path: "/sales/quotations",
          children: {
            ADD: {
              key: "ADD_QUOTATION",
              label: "Thêm báo giá",
              path: "/sales/quotations/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_QUOTATION",
              label: "Sửa báo giá",
              path: "/sales/quotations/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_QUOTATION",
              label: "Chi tiết báo giá",
              path: "/sales/quotations/detail/:id",
              isShow: false,
            },
          },
        },
        SALES_ORDER: {
          key: "SALES_ORDER",
          label: "Đơn hàng",
          path: "/sales/orders",
          children: {
            ADD: {
              key: "ADD_SALES_ORDER",
              label: "Thêm đơn hàng",
              path: "/sales/orders/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_SALES_ORDER",
              label: "Sửa đơn hàng",
              path: "/sales/orders/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_SALES_ORDER",
              label: "Chi tiết đơn hàng",
              path: "/sales/orders/detail/:id",
              isShow: false,
            },
          },
        },
        FORECAST: {
          key: "FORECAST",
          label: "Dự báo doanh số",
          path: "/sales/forecast",
        },
        OPPORTUNITY_POOL: {
          key: "OPPORTUNITY_POOL",
          label: "Bể cơ hội chung",
          path: "/sales/opportunity-pool",
        },
        RECURRING_ORDER: {
          key: "RECURRING_ORDER",
          label: "Đơn định kỳ",
          path: "/sales/recurring-orders",
        },
        PURCHASE_FORECAST: {
          key: "PURCHASE_FORECAST",
          label: "Dự đoán mua lại",
          path: "/sales/purchase-forecasts",
        },
        LEAD_SETTING: {
          key: "LEAD_SETTING",
          label: "Thiết lập tiềm năng",
          path: "/sales/lead-settings",
        },
      },
    },

    CUSTOMER_MANAGER: {
      key: "CUSTOMER_MANAGER",
      label: "Khách hàng",
      icon: Building2,
      path: "/customers",
      children: {
        CUSTOMER: {
          key: "CUSTOMER",
          label: "Danh sách khách hàng",
          path: "/customers/list",
          children: {
            ADD: {
              key: "ADD_CUSTOMER",
              label: "Thêm khách hàng",
              path: "/customers/list/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_CUSTOMER",
              label: "Sửa khách hàng",
              path: "/customers/list/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_CUSTOMER",
              label: "Chi tiết khách hàng",
              path: "/customers/list/detail/:id",
              isShow: false,
            },
          },
        },
        CUSTOMER_MERGE: {
          key: "CUSTOMER_MERGE",
          label: "Gộp hồ sơ",
          path: "/customers/merges",
        },
      },
    },

    SUPPORT: {
      key: "SUPPORT",
      label: "Chăm sóc khách hàng",
      icon: Headset,
      path: "/support",
      children: {
        TICKET: {
          key: "TICKET",
          label: "Phiếu yêu cầu",
          path: "/support/tickets",
          children: {
            ADD: {
              key: "ADD_TICKET",
              label: "Tiếp nhận yêu cầu",
              path: "/support/tickets/add",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_TICKET",
              label: "Chi tiết phiếu",
              path: "/support/tickets/detail/:id",
              isShow: false,
            },
          },
        },
        INBOX: {
          key: "INBOX",
          label: "Hộp thư chung",
          path: "/support/inbox",
        },
        CHAT_CHANNEL: {
          key: "CHAT_CHANNEL",
          label: "Kênh chat",
          path: "/support/chat-channels",
        },
        KNOWLEDGE: {
          key: "KNOWLEDGE",
          label: "Kho kiến thức",
          path: "/support/knowledge",
        },
        NPS_SURVEY: {
          key: "NPS_SURVEY",
          label: "Khảo sát NPS",
          path: "/support/nps",
        },
        SLA_POLICY: {
          key: "SLA_POLICY",
          label: "Cam kết SLA",
          path: "/support/sla-policies",
        },
        CALENDAR: {
          key: "CALENDAR",
          label: "Lịch làm việc",
          path: "/support/calendars",
          children: {
            DETAIL: {
              key: "DETAIL_CALENDAR",
              label: "Sửa lịch làm việc",
              path: "/support/calendars/detail/:id",
              isShow: false,
            },
          },
        },
        WARRANTY: {
          key: "WARRANTY",
          label: "Bảo hành",
          path: "/support/warranties",
        },
      },
    },

    CALL_CENTER: {
      key: "CALL_CENTER",
      label: "Tổng đài",
      icon: Phone,
      path: "/calls",
      children: {
        CALL_DESK: { key: "CALL_DESK", label: "Bàn gọi", path: "/calls/desk" },
        CALL_LOG: {
          key: "CALL_LOG",
          label: "Nhật ký cuộc gọi",
          path: "/calls/logs",
        },
        CALL_LIST: {
          key: "CALL_LIST",
          label: "Danh sách gọi ra",
          path: "/calls/lists",
        },
        CALL_REPORT: {
          key: "CALL_REPORT",
          label: "Chỉ số tổng đài",
          path: "/calls/report",
        },
        CALL_QUALITY: {
          key: "CALL_QUALITY",
          label: "Chất lượng cuộc gọi",
          path: "/calls/quality",
        },
        CALL_SETTING: {
          key: "CALL_SETTING",
          label: "Thiết lập tổng đài",
          path: "/calls/settings",
        },
      },
    },

    AUTOMATION_GROUP: {
      key: "AUTOMATION_GROUP",
      label: "Tiếp thị tự động",
      icon: Workflow,
      path: "/automation",
      children: {
        AUTOMATION: {
          key: "AUTOMATION",
          label: "Kịch bản",
          path: "/automation/scenarios",
          children: {
            DETAIL: {
              key: "DETAIL_AUTOMATION",
              label: "Chi tiết kịch bản",
              path: "/automation/scenarios/detail/:id",
              isShow: false,
            },
          },
        },
        AB_TEST: {
          key: "AB_TEST",
          label: "So sánh mẫu tin",
          path: "/automation/ab-tests",
        },
        ATTRIBUTION: {
          key: "ATTRIBUTION",
          label: "Ghi công chiến dịch",
          path: "/automation/attribution",
        },
      },
    },

    PRIVACY: {
      key: "PRIVACY",
      label: "Dữ liệu cá nhân",
      icon: ShieldCheck,
      path: "/privacy",
      children: {
        CONSENT: {
          key: "CONSENT",
          label: "Sự đồng ý",
          path: "/privacy/consents",
        },
        CAMPAIGN: {
          key: "CAMPAIGN",
          label: "Chiến dịch gửi tin",
          path: "/privacy/campaigns",
          children: {
            DETAIL: {
              key: "DETAIL_CAMPAIGN",
              label: "Chi tiết chiến dịch",
              path: "/privacy/campaigns/detail/:id",
              isShow: false,
            },
          },
        },
        MESSAGE_LOG: {
          key: "MESSAGE_LOG",
          label: "Nhật ký gửi tin",
          path: "/privacy/messages",
        },
        DO_NOT_CONTACT: {
          key: "DO_NOT_CONTACT",
          label: "Không quảng cáo",
          path: "/privacy/do-not-contact",
        },
        SENDING_RULE: {
          key: "SENDING_RULE",
          label: "Giới hạn gửi",
          path: "/privacy/sending-rules",
        },
        DATA_REQUEST: {
          key: "DATA_REQUEST",
          label: "Yêu cầu dữ liệu",
          path: "/privacy/data-requests",
          children: {
            DETAIL: {
              key: "DETAIL_DATA_REQUEST",
              label: "Chi tiết yêu cầu",
              path: "/privacy/data-requests/detail/:id",
              isShow: false,
            },
          },
        },
      },
    },

    CHANNEL: {
      key: "CHANNEL",
      label: "Kênh bán",
      icon: Store,
      path: "/channels",
      children: {
        POS_SELL: {
          key: "POS_SELL",
          label: "Bán tại quầy",
          path: "/channels/pos",
        },
        POS_SALE: {
          key: "POS_SALE",
          label: "Hóa đơn quầy",
          path: "/channels/pos-sales",
        },
        POS_SHIFT: {
          key: "POS_SHIFT",
          label: "Ca bán",
          path: "/channels/pos-shifts",
        },
        POS_PROFILE: {
          key: "POS_PROFILE",
          label: "Quầy bán",
          path: "/channels/pos-profiles",
        },
        MARKETPLACE_SHOP: {
          key: "MARKETPLACE_SHOP",
          label: "Gian hàng sàn",
          path: "/channels/shops",
          children: {
            DETAIL: {
              key: "DETAIL_MARKETPLACE_SHOP",
              label: "Chi tiết gian hàng",
              path: "/channels/shops/detail/:id",
              isShow: false,
            },
          },
        },
        MARKETPLACE_ORDER: {
          key: "MARKETPLACE_ORDER",
          label: "Đơn sàn",
          path: "/channels/marketplace-orders",
        },
        MARKETPLACE_SETTLEMENT: {
          key: "MARKETPLACE_SETTLEMENT",
          label: "Đối soát sàn",
          path: "/channels/settlements",
          children: {
            DETAIL: {
              key: "DETAIL_MARKETPLACE_SETTLEMENT",
              label: "Chi tiết đối soát",
              path: "/channels/settlements/detail/:id",
              isShow: false,
            },
          },
        },
        DISTRIBUTOR: {
          key: "DISTRIBUTOR",
          label: "Nhà phân phối",
          path: "/channels/distributors",
          children: {
            DETAIL: {
              key: "DETAIL_DISTRIBUTOR",
              label: "Chi tiết nhà phân phối",
              path: "/channels/distributors/detail/:id",
              isShow: false,
            },
          },
        },
        DISTRIBUTOR_ORDER: {
          key: "DISTRIBUTOR_ORDER",
          label: "Đơn bán ra của NPP",
          path: "/channels/distributor-orders",
        },
        DISTRIBUTOR_BONUS: {
          key: "DISTRIBUTOR_BONUS",
          label: "Thưởng nhà phân phối",
          path: "/channels/bonuses",
        },
      },
    },

    FINANCE: {
      key: "FINANCE",
      label: "Tài chính & công nợ",
      icon: Wallet,
      path: "/finance",
      children: {
        CONTRACT: {
          key: "CONTRACT",
          label: "Hợp đồng",
          path: "/finance/contracts",
        },
        INVOICE: {
          key: "INVOICE",
          label: "Hóa đơn",
          path: "/finance/invoices",
        },
        PAYMENT: {
          key: "PAYMENT",
          label: "Thu tiền",
          path: "/finance/payments",
        },
        BANK_TRANSACTION: {
          key: "BANK_TRANSACTION",
          label: "Giao dịch ngân hàng",
          path: "/finance/bank-transactions",
        },
        SALES_RETURN: {
          key: "SALES_RETURN",
          label: "Trả hàng",
          path: "/finance/sales-returns",
        },
        AGING: {
          key: "AGING",
          label: "Tuổi nợ & đối chiếu",
          path: "/finance/aging",
        },
      },
    },

    ENGAGEMENT: {
      key: "ENGAGEMENT",
      label: "Chăm sóc & đi tuyến",
      icon: CalendarCheck,
      path: "/engagement",
      children: {
        ACTIVITY: {
          key: "ACTIVITY",
          label: "Hoạt động",
          path: "/engagement/activities",
        },
        ROUTE: {
          key: "ROUTE",
          label: "Tuyến",
          path: "/engagement/routes",
        },
        VISIT: {
          key: "VISIT",
          label: "Viếng thăm",
          path: "/engagement/visits",
        },
        RFM: {
          key: "RFM",
          label: "Phân nhóm RFM",
          path: "/engagement/rfm",
        },
        LOYALTY: {
          key: "LOYALTY",
          label: "Tích điểm",
          path: "/engagement/loyalty",
        },
        MEMBERSHIP: {
          key: "MEMBERSHIP",
          label: "Hạng thành viên",
          path: "/engagement/membership",
        },
        MY_CALENDAR: {
          key: "MY_CALENDAR",
          label: "Lịch Google và Outlook",
          path: "/engagement/calendar",
        },
      },
    },

    PERFORMANCE: {
      key: "PERFORMANCE",
      label: "Chỉ tiêu & hoa hồng",
      icon: Target,
      path: "/performance",
      children: {
        SALES_TEAM: {
          key: "SALES_TEAM",
          label: "Nhóm bán hàng",
          path: "/performance/teams",
        },
        SALES_TARGET: {
          key: "SALES_TARGET",
          label: "Chỉ tiêu",
          path: "/performance/targets",
        },
        COMMISSION: {
          key: "COMMISSION",
          label: "Hoa hồng",
          path: "/performance/commissions",
        },
      },
    },

    REPORT_GROUP: {
      key: "REPORT_GROUP",
      label: "Báo cáo",
      icon: BarChart3,
      path: "/reports",
      children: {
        REPORT: {
          key: "REPORT",
          label: "Báo cáo tổng hợp",
          path: "/reports/overview",
        },
        EXPORT: {
          key: "EXPORT",
          label: "Xuất dữ liệu",
          path: "/reports/exports",
        },
      },
    },

    PRICING: {
      key: "PRICING",
      label: "Hàng hóa & giá",
      icon: Tags,
      path: "/pricing",
      children: {
        PRODUCT: {
          key: "PRODUCT",
          label: "Hàng hóa",
          path: "/pricing/products",
          children: {
            ADD: {
              key: "ADD_PRODUCT",
              label: "Thêm hàng hóa",
              path: "/pricing/products/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_PRODUCT",
              label: "Sửa hàng hóa",
              path: "/pricing/products/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_PRODUCT",
              label: "Chi tiết hàng hóa",
              path: "/pricing/products/detail/:id",
              isShow: false,
            },
          },
        },
        PRICE_LIST: {
          key: "PRICE_LIST",
          label: "Bảng giá",
          path: "/pricing/price-lists",
          children: {
            ADD: {
              key: "ADD_PRICE_LIST",
              label: "Thêm bảng giá",
              path: "/pricing/price-lists/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_PRICE_LIST",
              label: "Sửa bảng giá",
              path: "/pricing/price-lists/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_PRICE_LIST",
              label: "Chi tiết bảng giá",
              path: "/pricing/price-lists/detail/:id",
              isShow: false,
            },
          },
        },
        PROMOTION: {
          key: "PROMOTION",
          label: "Khuyến mại",
          path: "/pricing/promotions",
        },
        PAYMENT_TERM: {
          key: "PAYMENT_TERM",
          label: "Điều khoản thanh toán",
          path: "/pricing/payment-terms",
          children: {
            ADD: {
              key: "ADD_PAYMENT_TERM",
              label: "Thêm điều khoản",
              path: "/pricing/payment-terms/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_PAYMENT_TERM",
              label: "Sửa điều khoản",
              path: "/pricing/payment-terms/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_PAYMENT_TERM",
              label: "Chi tiết điều khoản",
              path: "/pricing/payment-terms/detail/:id",
              isShow: false,
            },
          },
        },
        APPROVAL_RULES: {
          key: "APPROVAL_RULES",
          label: "Ma trận duyệt chiết khấu",
          path: "/pricing/approval-rules",
        },
      },
    },

    CATALOG: {
      key: "CATALOG",
      label: "Danh mục",
      icon: ListChecks,
      path: "/catalog",
      children: {
        LEAD_SOURCE: {
          key: "LEAD_SOURCE",
          label: "Nguồn tiềm năng",
          path: "/catalog/lead-sources",
          children: {
            ADD: {
              key: "ADD_LEAD_SOURCE",
              label: "Thêm nguồn tiềm năng",
              path: "/catalog/lead-sources/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_LEAD_SOURCE",
              label: "Sửa nguồn tiềm năng",
              path: "/catalog/lead-sources/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_LEAD_SOURCE",
              label: "Chi tiết nguồn tiềm năng",
              path: "/catalog/lead-sources/detail/:id",
              isShow: false,
            },
          },
        },
        SALES_STAGE: {
          key: "SALES_STAGE",
          label: "Giai đoạn cơ hội",
          path: "/catalog/sales-stages",
          children: {
            ADD: {
              key: "ADD_SALES_STAGE",
              label: "Thêm giai đoạn",
              path: "/catalog/sales-stages/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_SALES_STAGE",
              label: "Sửa giai đoạn",
              path: "/catalog/sales-stages/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_SALES_STAGE",
              label: "Chi tiết giai đoạn",
              path: "/catalog/sales-stages/detail/:id",
              isShow: false,
            },
          },
        },
        REASON_CODE: {
          key: "REASON_CODE",
          label: "Lý do",
          path: "/catalog/reason-codes",
          children: {
            ADD: {
              key: "ADD_REASON_CODE",
              label: "Thêm lý do",
              path: "/catalog/reason-codes/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_REASON_CODE",
              label: "Sửa lý do",
              path: "/catalog/reason-codes/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_REASON_CODE",
              label: "Chi tiết lý do",
              path: "/catalog/reason-codes/detail/:id",
              isShow: false,
            },
          },
        },
        CUSTOMER_GROUP: {
          key: "CUSTOMER_GROUP",
          label: "Loại khách hàng",
          path: "/catalog/customer-groups",
          children: {
            ADD: {
              key: "ADD_CUSTOMER_GROUP",
              label: "Thêm loại khách hàng",
              path: "/catalog/customer-groups/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_CUSTOMER_GROUP",
              label: "Sửa loại khách hàng",
              path: "/catalog/customer-groups/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_CUSTOMER_GROUP",
              label: "Chi tiết loại khách hàng",
              path: "/catalog/customer-groups/detail/:id",
              isShow: false,
            },
          },
        },
        TERRITORY: {
          key: "TERRITORY",
          label: "Khu vực",
          path: "/catalog/territories",
          children: {
            ADD: {
              key: "ADD_TERRITORY",
              label: "Thêm khu vực",
              path: "/catalog/territories/add",
              isShow: false,
            },
            EDIT: {
              key: "EDIT_TERRITORY",
              label: "Sửa khu vực",
              path: "/catalog/territories/edit/:id",
              isShow: false,
            },
            DETAIL: {
              key: "DETAIL_TERRITORY",
              label: "Chi tiết khu vực",
              path: "/catalog/territories/detail/:id",
              isShow: false,
            },
          },
        },
      },
    },

    USER_MANAGER: {
      key: "USER_MANAGER",
      label: "Nhân sự",
      icon: Users,
      path: "/user-manager",
      children: {
        EMPLOYEE_MANAGER: {
          key: "EMPLOYEE_MANAGER",
          label: "Quản lý nhân viên",
          path: "/user-manager/employee-manager",
          children: {
            ADD_EMPLOYEE: {
              key: "ADD_EMPLOYEE",
              label: "Thêm nhân viên",
              path: "/user-manager/employee-manager/add",
              isShow: false,
            },
            EDIT_EMPLOYEE: {
              key: "EDIT_EMPLOYEE",
              label: "Sửa nhân viên",
              path: "/user-manager/employee-manager/edit/:id",
              isShow: false,
            },
            DETAIL_EMPLOYEE: {
              key: "DETAIL_EMPLOYEE",
              label: "Chi tiết nhân viên",
              path: "/user-manager/employee-manager/detail/:id",
              isShow: false,
            },
          },
        },
      },
    },

    PERMISSION_MANAGER: {
      key: "PERMISSION_MANAGER",
      label: "Phân quyền",
      icon: Shield,
      path: "/permission-manager",
      children: {
        ROLE_MANAGER: {
          key: "ROLE_MANAGER",
          label: "Quản lý vai trò",
          path: "/permission-manager/role-manager",
          children: {
            ADD_ROLE: {
              key: "ADD_ROLE",
              label: "Thêm vai trò",
              path: "/permission-manager/role-manager/add",
              isShow: false,
            },
            EDIT_ROLE: {
              key: "EDIT_ROLE",
              label: "Sửa vai trò",
              path: "/permission-manager/role-manager/edit/:id",
              isShow: false,
            },
            DETAIL_ROLE: {
              key: "DETAIL_ROLE",
              label: "Chi tiết vai trò",
              path: "/permission-manager/role-manager/detail/:id",
              isShow: false,
            },
          },
        },
        ASSING_PERMISSION: {
          key: "ASSING_PERMISSION",
          label: "Gán quyền",
          path: "/permission-manager/assing-permission",
        },
      },
    },

    SETTINGS: {
      key: "SETTINGS",
      label: "Cài đặt",
      icon: Settings,
      path: "/settings",
      children: {
        COMPANY_PROFILE: {
          key: "COMPANY_PROFILE",
          label: "Thông tin công ty",
          path: "/settings/company",
        },
        AI_SETTING: {
          key: "AI_SETTING",
          label: "Trợ lý AI",
          path: "/settings/ai",
        },
        WMS_LINK: {
          key: "WMS_LINK",
          label: "Nối Kho vận",
          icon: Settings,
          path: "/settings/wms",
        },
        DYNAMIC_CONFIG: {
          key: "DYNAMIC_CONFIG",
          label: "Cấu hình động",
          icon: Settings,
          path: "/settings/dynamic-config",
          children: {
            ADD_SETTING: {
              key: "ADD_SETTING",
              label: "Thêm cấu hình",
              path: "/settings/dynamic-config/add",
              isShow: false,
            },
            EDIT_SETTING: {
              key: "EDIT_SETTING",
              label: "Sửa cấu hình",
              path: "/settings/dynamic-config/edit/:id",
              isShow: false,
            },
            DETAIL_SETTING: {
              key: "DETAIL_SETTING",
              label: "Chi tiết cấu hình",
              path: "/settings/dynamic-config/detail/:id",
              isShow: false,
            },
          },
        },
      },
    },
  },
};
