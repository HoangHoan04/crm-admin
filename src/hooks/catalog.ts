import type {
  CatalogDto,
  CatalogFilterDto,
  SalesStageOption,
  SaveCatalogDto,
  SelectOption,
} from "@/dto";
import { API_ENDPOINTS } from "@/services/endpoint";
import { createCrudHooks } from "./_crud";

export const leadSourceHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(API_ENDPOINTS.LEAD_SOURCE);
export const reasonCodeHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(API_ENDPOINTS.REASON_CODE);
export const customerGroupHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(API_ENDPOINTS.CUSTOMER_GROUP);
export const territoryHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(API_ENDPOINTS.TERRITORY);
export const salesStageHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(API_ENDPOINTS.SALES_STAGE);

export const useLeadSourceOptions = () =>
  leadSourceHooks.useSelectBox<SelectOption>();
export const useCustomerGroupOptions = () =>
  customerGroupHooks.useSelectBox<SelectOption>();
export const useTerritoryOptions = () =>
  territoryHooks.useSelectBox<SelectOption>();
export const useSalesStageOptions = () =>
  salesStageHooks.useSelectBox<SalesStageOption>();
export const useReasonOptions = (
  appliesTo: "lead_disqualify" | "opportunity_lost",
) =>
  reasonCodeHooks.useSelectBox<SelectOption>(
    API_ENDPOINTS.REASON_CODE.SELECT_BOX_BY(appliesTo),
  );
