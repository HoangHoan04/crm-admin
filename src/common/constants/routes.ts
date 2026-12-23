import {
  Building2,
  Home,
  ListChecks,
  Settings,
  Shield,
  Target,
  Users,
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
        FORECAST: {
          key: "FORECAST",
          label: "Dự báo doanh số",
          path: "/sales/forecast",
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
