import { ROUTES } from "@/common/constants";
import AppLayout from "@/layout/AppLayout";
import LoginPage from "@/pages/auth/LoginPage";
import HomePage from "@/pages/main/home";
import LeadListPage from "@/pages/main/sales/lead";
import LeadAddPage from "@/pages/main/sales/lead/add";
import LeadEditPage from "@/pages/main/sales/lead/edit";
import LeadDetailPage from "@/pages/main/sales/lead/detail";
import OpportunityListPage from "@/pages/main/sales/opportunity";
import OpportunityAddPage from "@/pages/main/sales/opportunity/add";
import OpportunityEditPage from "@/pages/main/sales/opportunity/edit";
import OpportunityDetailPage from "@/pages/main/sales/opportunity/detail";
import OpportunityPipelinePage from "@/pages/main/sales/opportunity/pipeline";
import ForecastPage from "@/pages/main/sales/forecast";
import CustomerListPage from "@/pages/main/customer";
import CustomerAddPage from "@/pages/main/customer/add";
import CustomerEditPage from "@/pages/main/customer/edit";
import CustomerDetailPage from "@/pages/main/customer/detail";
import LeadSourceListPage from "@/pages/main/catalog/lead-source";
import LeadSourceAddPage from "@/pages/main/catalog/lead-source/add";
import LeadSourceEditPage from "@/pages/main/catalog/lead-source/edit";
import LeadSourceDetailPage from "@/pages/main/catalog/lead-source/detail";
import SalesStageListPage from "@/pages/main/catalog/sales-stage";
import SalesStageAddPage from "@/pages/main/catalog/sales-stage/add";
import SalesStageEditPage from "@/pages/main/catalog/sales-stage/edit";
import SalesStageDetailPage from "@/pages/main/catalog/sales-stage/detail";
import ReasonCodeListPage from "@/pages/main/catalog/reason-code";
import ReasonCodeAddPage from "@/pages/main/catalog/reason-code/add";
import ReasonCodeEditPage from "@/pages/main/catalog/reason-code/edit";
import ReasonCodeDetailPage from "@/pages/main/catalog/reason-code/detail";
import CustomerGroupListPage from "@/pages/main/catalog/customer-group";
import CustomerGroupAddPage from "@/pages/main/catalog/customer-group/add";
import CustomerGroupEditPage from "@/pages/main/catalog/customer-group/edit";
import CustomerGroupDetailPage from "@/pages/main/catalog/customer-group/detail";
import TerritoryListPage from "@/pages/main/catalog/territory";
import TerritoryAddPage from "@/pages/main/catalog/territory/add";
import TerritoryEditPage from "@/pages/main/catalog/territory/edit";
import TerritoryDetailPage from "@/pages/main/catalog/territory/detail";
import EmployeeListPage from "@/pages/main/user/employee";
import AddEmployeePage from "@/pages/main/user/employee/add";
import EditEmployeePage from "@/pages/main/user/employee/edit";
import DetailEmployeePage from "@/pages/main/user/employee/detail";
import RoleListPage from "@/pages/main/permission/role";
import AddRolePage from "@/pages/main/permission/role/add";
import EditRolePage from "@/pages/main/permission/role/edit";
import DetailRolePage from "@/pages/main/permission/role/detail";
import AssignPermissionPage from "@/pages/main/permission/assign-permission";
import AppSettingPage from "@/pages/main/settings/app-setting";
import AddAppSettingPage from "@/pages/main/settings/app-setting/add";
import EditAppSettingPage from "@/pages/main/settings/app-setting/edit";
import DetailAppSettingPage from "@/pages/main/settings/app-setting/detail";
import NotFound from "@/pages/other/NotFound";
import { Route, Routes } from "react-router-dom";
import AuthBootstrap from "./AuthBootstrap";
import PrivateRoute from "./PrivateRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthBootstrap />}>
        <Route path={ROUTES.AUTH.LOGIN.path} element={<LoginPage />} />
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route
              path={ROUTES.MAIN.SALES.children.LEAD.path}
              element={<LeadListPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.LEAD.children.ADD.path}
              element={<LeadAddPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.LEAD.children.EDIT.path}
              element={<LeadEditPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.LEAD.children.DETAIL.path}
              element={<LeadDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.OPPORTUNITY.path}
              element={<OpportunityListPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.OPPORTUNITY.children.ADD.path}
              element={<OpportunityAddPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.OPPORTUNITY.children.EDIT.path}
              element={<OpportunityEditPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.OPPORTUNITY.children.DETAIL.path}
              element={<OpportunityDetailPage />}
            />
            <Route
              path={
                ROUTES.MAIN.SALES.children.OPPORTUNITY.children.PIPELINE.path
              }
              element={<OpportunityPipelinePage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.FORECAST.path}
              element={<ForecastPage />}
            />
            <Route
              path={ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.path}
              element={<CustomerListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.ADD.path
              }
              element={<CustomerAddPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.EDIT
                  .path
              }
              element={<CustomerEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL
                  .path
              }
              element={<CustomerDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.LEAD_SOURCE.path}
              element={<LeadSourceListPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.LEAD_SOURCE.children.ADD.path}
              element={<LeadSourceAddPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.LEAD_SOURCE.children.EDIT.path}
              element={<LeadSourceEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.LEAD_SOURCE.children.DETAIL.path
              }
              element={<LeadSourceDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.SALES_STAGE.path}
              element={<SalesStageListPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.SALES_STAGE.children.ADD.path}
              element={<SalesStageAddPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.SALES_STAGE.children.EDIT.path}
              element={<SalesStageEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.SALES_STAGE.children.DETAIL.path
              }
              element={<SalesStageDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.REASON_CODE.path}
              element={<ReasonCodeListPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.REASON_CODE.children.ADD.path}
              element={<ReasonCodeAddPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.REASON_CODE.children.EDIT.path}
              element={<ReasonCodeEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.REASON_CODE.children.DETAIL.path
              }
              element={<ReasonCodeDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.CUSTOMER_GROUP.path}
              element={<CustomerGroupListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.CUSTOMER_GROUP.children.ADD.path
              }
              element={<CustomerGroupAddPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.CUSTOMER_GROUP.children.EDIT.path
              }
              element={<CustomerGroupEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CATALOG.children.CUSTOMER_GROUP.children.DETAIL.path
              }
              element={<CustomerGroupDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.TERRITORY.path}
              element={<TerritoryListPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.TERRITORY.children.ADD.path}
              element={<TerritoryAddPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.TERRITORY.children.EDIT.path}
              element={<TerritoryEditPage />}
            />
            <Route
              path={ROUTES.MAIN.CATALOG.children.TERRITORY.children.DETAIL.path}
              element={<TerritoryDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER.path}
              element={<EmployeeListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER.children
                  .ADD_EMPLOYEE.path
              }
              element={<AddEmployeePage />}
            />
            <Route
              path={
                ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER.children
                  .EDIT_EMPLOYEE.path
              }
              element={<EditEmployeePage />}
            />
            <Route
              path={
                ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER.children
                  .DETAIL_EMPLOYEE.path
              }
              element={<DetailEmployeePage />}
            />
            <Route
              path={ROUTES.MAIN.PERMISSION_MANAGER.children.ROLE_MANAGER.path}
              element={<RoleListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.PERMISSION_MANAGER.children.ROLE_MANAGER.children
                  .ADD_ROLE.path
              }
              element={<AddRolePage />}
            />
            <Route
              path={
                ROUTES.MAIN.PERMISSION_MANAGER.children.ROLE_MANAGER.children
                  .EDIT_ROLE.path
              }
              element={<EditRolePage />}
            />
            <Route
              path={
                ROUTES.MAIN.PERMISSION_MANAGER.children.ROLE_MANAGER.children
                  .DETAIL_ROLE.path
              }
              element={<DetailRolePage />}
            />
            <Route
              path={
                ROUTES.MAIN.PERMISSION_MANAGER.children.ASSING_PERMISSION.path
              }
              element={<AssignPermissionPage />}
            />
            <Route
              path={ROUTES.MAIN.SETTINGS.children.DYNAMIC_CONFIG.path}
              element={<AppSettingPage />}
            />
            <Route
              path={
                ROUTES.MAIN.SETTINGS.children.DYNAMIC_CONFIG.children
                  .ADD_SETTING.path
              }
              element={<AddAppSettingPage />}
            />
            <Route
              path={
                ROUTES.MAIN.SETTINGS.children.DYNAMIC_CONFIG.children
                  .EDIT_SETTING.path
              }
              element={<EditAppSettingPage />}
            />
            <Route
              path={
                ROUTES.MAIN.SETTINGS.children.DYNAMIC_CONFIG.children
                  .DETAIL_SETTING.path
              }
              element={<DetailAppSettingPage />}
            />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
