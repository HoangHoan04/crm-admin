import { ROUTES } from "@/common/constants";
import AppLayout from "@/layout/AppLayout";
import CoreLoginPage from "@/pages/auth/CoreLogin";
import LoginPage from "@/pages/auth/LoginPage";
import HomePage from "@/pages/main/home";
import ContractPage from "@/pages/main/finance/contract";
import InvoicePage from "@/pages/main/finance/invoice";
import WmsLinkPage from "@/pages/main/settings/wms";
import BankTransactionPage from "@/pages/main/finance/bank-transaction";
import PaymentPage from "@/pages/main/finance/payment";
import SalesReturnPage from "@/pages/main/finance/sales-return";
import AgingPage from "@/pages/main/finance/aging";
import ActivityPage from "@/pages/main/engagement/activity";
import RoutePage from "@/pages/main/engagement/route";
import VisitPage from "@/pages/main/engagement/visit";
import RfmPage from "@/pages/main/engagement/rfm";
import LoyaltyPage from "@/pages/main/engagement/loyalty";
import TeamPage from "@/pages/main/performance/team";
import TargetPage from "@/pages/main/performance/target";
import CommissionPage from "@/pages/main/performance/commission";
import ReportPage from "@/pages/main/report/overview";
import ExportPage from "@/pages/main/report/export";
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
import QuotationListPage from "@/pages/main/sales/quotation";
import QuotationAddPage from "@/pages/main/sales/quotation/add";
import QuotationEditPage from "@/pages/main/sales/quotation/edit";
import QuotationDetailPage from "@/pages/main/sales/quotation/detail";
import SalesOrderListPage from "@/pages/main/sales/order";
import SalesOrderAddPage from "@/pages/main/sales/order/add";
import SalesOrderEditPage from "@/pages/main/sales/order/edit";
import SalesOrderDetailPage from "@/pages/main/sales/order/detail";
import ProductListPage from "@/pages/main/catalog/product";
import ProductAddPage from "@/pages/main/catalog/product/add";
import ProductEditPage from "@/pages/main/catalog/product/edit";
import ProductDetailPage from "@/pages/main/catalog/product/detail";
import PaymentTermListPage from "@/pages/main/catalog/payment-term";
import PaymentTermAddPage from "@/pages/main/catalog/payment-term/add";
import PaymentTermEditPage from "@/pages/main/catalog/payment-term/edit";
import PaymentTermDetailPage from "@/pages/main/catalog/payment-term/detail";
import PriceListListPage from "@/pages/main/pricing/price-list";
import PriceListAddPage from "@/pages/main/pricing/price-list/add";
import PriceListEditPage from "@/pages/main/pricing/price-list/edit";
import PriceListDetailPage from "@/pages/main/pricing/price-list/detail";
import ApprovalRulesPage from "@/pages/main/pricing/approval-rules";
import TicketListPage from "@/pages/main/support/ticket";
import AddTicketPage from "@/pages/main/support/ticket/add";
import TicketDetailPage from "@/pages/main/support/ticket/detail";
import SlaPolicyPage from "@/pages/main/support/sla-policy";
import CalendarListPage from "@/pages/main/support/calendar";
import CalendarDetailPage from "@/pages/main/support/calendar/detail";
import ConsentPage from "@/pages/main/privacy/consent";
import CampaignListPage from "@/pages/main/privacy/campaign";
import CampaignDetailPage from "@/pages/main/privacy/campaign/detail";
import MessageLogPage from "@/pages/main/privacy/message";
import DncPage from "@/pages/main/privacy/dnc";
import SendingRulePage from "@/pages/main/privacy/sending-rule";
import DataRequestListPage from "@/pages/main/privacy/data-request";
import DataRequestDetailPage from "@/pages/main/privacy/data-request/detail";
import PosSellPage from "@/pages/main/channel/pos";
import PosSaleListPage from "@/pages/main/channel/pos-sale";
import PosShiftListPage from "@/pages/main/channel/pos-shift";
import PosProfilePage from "@/pages/main/channel/pos-profile";
import ShopListPage from "@/pages/main/channel/shop";
import ShopDetailPage from "@/pages/main/channel/shop/detail";
import MpOrderPage from "@/pages/main/channel/mp-order";
import SettlementListPage from "@/pages/main/channel/settlement";
import SettlementDetailPage from "@/pages/main/channel/settlement/detail";
import DistributorListPage from "@/pages/main/channel/distributor";
import DistributorDetailPage from "@/pages/main/channel/distributor/detail";
import DistributorOrderPage from "@/pages/main/channel/distributor-order";
import LeadSettingPage from "@/pages/main/sales/lead/settings";
import PromotionPage from "@/pages/main/promotion";
import CompanyProfilePage from "@/pages/main/settings-company";
import CalendarPage from "@/pages/main/calendar";
import RecurringPage from "@/pages/main/recurring";
import ForecastReorderPage from "@/pages/main/recurring/forecast";
import KnowledgePage from "@/pages/main/knowledge";
import NpsPage from "@/pages/main/nps";
import MembershipPage from "@/pages/main/engagement/membership";
import InboxPage from "@/pages/main/inbox";
import ChatChannelPage from "@/pages/main/inbox/channels";
import OpportunityPoolPage from "@/pages/main/sales/opportunity/pool";
import CustomerMergePage from "@/pages/main/customer/merge";
import WarrantyPage from "@/pages/main/support/warranty";
import CallDeskPage from "@/pages/main/call/desk";
import CallLogPage from "@/pages/main/call/logs";
import CallListPage from "@/pages/main/call/lists";
import CallReportPage from "@/pages/main/call/report";
import CallSettingPage from "@/pages/main/call/settings";
import CallQualityPage from "@/pages/main/call/quality";
import AiSettingPage from "@/pages/main/settings-ai";
import ScenarioListPage from "@/pages/main/automation/scenario";
import ScenarioDetailPage from "@/pages/main/automation/scenario/detail";
import AbTestPage from "@/pages/main/automation/ab-test";
import AttributionPage from "@/pages/main/automation/attribution";
import DistributorBonusPage from "@/pages/main/channel/bonus";
import NotFound from "@/pages/other/NotFound";
import { Route, Routes } from "react-router-dom";
import AuthBootstrap from "./AuthBootstrap";
import PrivateRoute from "./PrivateRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login/core" element={<CoreLoginPage />} />
      <Route element={<AuthBootstrap />}>
        <Route path={ROUTES.AUTH.LOGIN.path} element={<LoginPage />} />
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route
              path={ROUTES.MAIN.SALES.children.LEAD_SETTING.path}
              element={<LeadSettingPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.OPPORTUNITY_POOL.path}
              element={<OpportunityPoolPage />}
            />
            <Route
              path={ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER_MERGE.path}
              element={<CustomerMergePage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.WARRANTY.path}
              element={<WarrantyPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_DESK.path}
              element={<CallDeskPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_LOG.path}
              element={<CallLogPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_LIST.path}
              element={<CallListPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_REPORT.path}
              element={<CallReportPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_SETTING.path}
              element={<CallSettingPage />}
            />
            <Route
              path={ROUTES.MAIN.CALL_CENTER.children.CALL_QUALITY.path}
              element={<CallQualityPage />}
            />
            <Route
              path={ROUTES.MAIN.SETTINGS.children.AI_SETTING.path}
              element={<AiSettingPage />}
            />
            <Route
              path={ROUTES.MAIN.AUTOMATION_GROUP.children.AUTOMATION.path}
              element={<ScenarioListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.AUTOMATION_GROUP.children.AUTOMATION.children.DETAIL
                  .path
              }
              element={<ScenarioDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.AUTOMATION_GROUP.children.AB_TEST.path}
              element={<AbTestPage />}
            />
            <Route
              path={ROUTES.MAIN.AUTOMATION_GROUP.children.ATTRIBUTION.path}
              element={<AttributionPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.DISTRIBUTOR_BONUS.path}
              element={<DistributorBonusPage />}
            />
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
              path={ROUTES.MAIN.SETTINGS.children.WMS_LINK.path}
              element={<WmsLinkPage />}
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
            <Route
              path={ROUTES.MAIN.SALES.children.QUOTATION.path}
              element={<QuotationListPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.QUOTATION.children.ADD.path}
              element={<QuotationAddPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.QUOTATION.children.EDIT.path}
              element={<QuotationEditPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.QUOTATION.children.DETAIL.path}
              element={<QuotationDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.SALES_ORDER.path}
              element={<SalesOrderListPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.SALES_ORDER.children.ADD.path}
              element={<SalesOrderAddPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.SALES_ORDER.children.EDIT.path}
              element={<SalesOrderEditPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.SALES_ORDER.children.DETAIL.path}
              element={<SalesOrderDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRODUCT.path}
              element={<ProductListPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRODUCT.children.ADD.path}
              element={<ProductAddPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRODUCT.children.EDIT.path}
              element={<ProductEditPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRODUCT.children.DETAIL.path}
              element={<ProductDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PAYMENT_TERM.path}
              element={<PaymentTermListPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PAYMENT_TERM.children.ADD.path}
              element={<PaymentTermAddPage />}
            />
            <Route
              path={
                ROUTES.MAIN.PRICING.children.PAYMENT_TERM.children.EDIT.path
              }
              element={<PaymentTermEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.PRICING.children.PAYMENT_TERM.children.DETAIL.path
              }
              element={<PaymentTermDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PROMOTION.path}
              element={<PromotionPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRICE_LIST.path}
              element={<PriceListListPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRICE_LIST.children.ADD.path}
              element={<PriceListAddPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.PRICE_LIST.children.EDIT.path}
              element={<PriceListEditPage />}
            />
            <Route
              path={
                ROUTES.MAIN.PRICING.children.PRICE_LIST.children.DETAIL.path
              }
              element={<PriceListDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRICING.children.APPROVAL_RULES.path}
              element={<ApprovalRulesPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.TICKET.path}
              element={<TicketListPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.TICKET.children.ADD.path}
              element={<AddTicketPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.TICKET.children.DETAIL.path}
              element={<TicketDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.SETTINGS.children.COMPANY_PROFILE.path}
              element={<CompanyProfilePage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.MY_CALENDAR.path}
              element={<CalendarPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.RECURRING_ORDER.path}
              element={<RecurringPage />}
            />
            <Route
              path={ROUTES.MAIN.SALES.children.PURCHASE_FORECAST.path}
              element={<ForecastReorderPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.KNOWLEDGE.path}
              element={<KnowledgePage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.NPS_SURVEY.path}
              element={<NpsPage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.MEMBERSHIP.path}
              element={<MembershipPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.INBOX.path}
              element={<InboxPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.CHAT_CHANNEL.path}
              element={<ChatChannelPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.SLA_POLICY.path}
              element={<SlaPolicyPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.CALENDAR.path}
              element={<CalendarListPage />}
            />
            <Route
              path={ROUTES.MAIN.SUPPORT.children.CALENDAR.children.DETAIL.path}
              element={<CalendarDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.CONSENT.path}
              element={<ConsentPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.CAMPAIGN.path}
              element={<CampaignListPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.CAMPAIGN.children.DETAIL.path}
              element={<CampaignDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.MESSAGE_LOG.path}
              element={<MessageLogPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.DO_NOT_CONTACT.path}
              element={<DncPage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.SENDING_RULE.path}
              element={<SendingRulePage />}
            />
            <Route
              path={ROUTES.MAIN.PRIVACY.children.DATA_REQUEST.path}
              element={<DataRequestListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.PRIVACY.children.DATA_REQUEST.children.DETAIL.path
              }
              element={<DataRequestDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.POS_SELL.path}
              element={<PosSellPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.POS_SALE.path}
              element={<PosSaleListPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.POS_SHIFT.path}
              element={<PosShiftListPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.POS_PROFILE.path}
              element={<PosProfilePage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SHOP.path}
              element={<ShopListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SHOP.children.DETAIL
                  .path
              }
              element={<ShopDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.MARKETPLACE_ORDER.path}
              element={<MpOrderPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SETTLEMENT.path}
              element={<SettlementListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SETTLEMENT.children
                  .DETAIL.path
              }
              element={<SettlementDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.DISTRIBUTOR.path}
              element={<DistributorListPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CHANNEL.children.DISTRIBUTOR.children.DETAIL.path
              }
              element={<DistributorDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.CHANNEL.children.DISTRIBUTOR_ORDER.path}
              element={<DistributorOrderPage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.CONTRACT.path}
              element={<ContractPage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.INVOICE.path}
              element={<InvoicePage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.PAYMENT.path}
              element={<PaymentPage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.BANK_TRANSACTION.path}
              element={<BankTransactionPage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.SALES_RETURN.path}
              element={<SalesReturnPage />}
            />
            <Route
              path={ROUTES.MAIN.FINANCE.children.AGING.path}
              element={<AgingPage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.ACTIVITY.path}
              element={<ActivityPage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.ROUTE.path}
              element={<RoutePage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.VISIT.path}
              element={<VisitPage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.RFM.path}
              element={<RfmPage />}
            />
            <Route
              path={ROUTES.MAIN.ENGAGEMENT.children.LOYALTY.path}
              element={<LoyaltyPage />}
            />
            <Route
              path={ROUTES.MAIN.PERFORMANCE.children.SALES_TEAM.path}
              element={<TeamPage />}
            />
            <Route
              path={ROUTES.MAIN.PERFORMANCE.children.SALES_TARGET.path}
              element={<TargetPage />}
            />
            <Route
              path={ROUTES.MAIN.PERFORMANCE.children.COMMISSION.path}
              element={<CommissionPage />}
            />
            <Route
              path={ROUTES.MAIN.REPORT_GROUP.children.REPORT.path}
              element={<ReportPage />}
            />
            <Route
              path={ROUTES.MAIN.REPORT_GROUP.children.EXPORT.path}
              element={<ExportPage />}
            />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
