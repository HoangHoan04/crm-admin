import type {
  ApprovalRuleDto,
  CatalogDto,
  CatalogFilterDto,
  CreditSummaryDto,
  OrderFilterDto,
  PriceListDto,
  ProductOption,
  QuotationDto,
  QuotationFilterDto,
  QuotationPreview,
  SaveCatalogDto,
  SaveOrderDto,
  SavePriceListDto,
  SaveQuotationDto,
  SalesOrderDto,
  SelectOption,
} from "@/dto";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useQuery } from "@tanstack/react-query";
import { createCrudHooks, useApiMutation } from "./_crud";
import { customerHooks } from "./customer";
import { opportunityHooks } from "./opportunity";

type Msg = { message: string; data?: any };
const EP = API_ENDPOINTS;

// ---------- Danh mục ----------
export const productHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(EP.PRODUCT);
export const paymentTermHooks = createCrudHooks<
  CatalogDto,
  CatalogFilterDto,
  SaveCatalogDto
>(EP.PAYMENT_TERM);
export const useProductOptions = () =>
  productHooks.useSelectBox<ProductOption>();
export const usePaymentTermOptions = () =>
  paymentTermHooks.useSelectBox<SelectOption>();

export const useApprovalRules = () => {
  const q = useQuery<ApprovalRuleDto[]>({
    queryKey: [EP.APPROVAL_RULES],
    queryFn: () => rootApiService.get(EP.APPROVAL_RULES),
  });
  return { data: q.data || [], isLoading: q.isLoading };
};
export const useSaveApprovalRules = () =>
  useApiMutation(
    (rules: ApprovalRuleDto[]) =>
      rootApiService.put<Msg>(EP.APPROVAL_RULES, { rules }),
    {
      invalidate: [[EP.APPROVAL_RULES]],
    },
  );

// ---------- Bảng giá ----------
export const priceListHooks = createCrudHooks<
  PriceListDto,
  { keyword?: string; status?: string },
  SavePriceListDto & { id?: string }
>({
  ...EP.PRICE_LIST,
});
export const useApprovePriceList = () =>
  useApiMutation(
    (id: string) => rootApiService.put<Msg>(EP.PRICE_LIST.APPROVE(id)),
    { invalidate: priceListHooks.keys },
  );

// ---------- Hạn mức nợ ----------
export const useCredit = (customerId?: string) => {
  const q = useQuery<CreditSummaryDto>({
    queryKey: [EP.CUSTOMER_CREDIT(customerId ?? "")],
    queryFn: () => rootApiService.get(EP.CUSTOMER_CREDIT(customerId!)),
    enabled: Boolean(customerId),
  });
  return { data: q.data, isLoading: q.isLoading };
};
export const useSetCredit = (customerId: string) =>
  useApiMutation(
    (body: {
      creditLimit: number;
      controlLevel: string;
      maxOverdueDays?: number;
      effectiveFrom?: string;
    }) => rootApiService.put<Msg>(EP.CUSTOMER_CREDIT(customerId), body),
    { invalidate: [[EP.CUSTOMER_CREDIT(customerId)]] },
  );

// ---------- Báo giá ----------
export const quotationHooks = createCrudHooks<
  QuotationDto,
  QuotationFilterDto,
  SaveQuotationDto & { id?: string }
>(EP.QUOTATION);

/** Tính thử đơn hàng tạo thẳng, có khuyến mại và mã giảm giá. */
export const useOrderPreview = (body: SaveOrderDto | null) => {
  const url = "/api/admin/sales-orders/preview";
  const q = useQuery<QuotationPreview>({
    queryKey: [url, body],
    queryFn: async () =>
      (await rootApiService.post<{ data: QuotationPreview }>(url, body)).data,
    enabled: Boolean(
      body?.customerId &&
      body.lines.length &&
      body.lines.every((l) => l.productId && l.qty > 0),
    ),
    placeholderData: (prev) => prev,
    retry: false,
  });
  return { data: q.data, error: q.error as Error | null };
};
export const useQuotationPreview = (body: SaveQuotationDto | null) => {
  const q = useQuery<QuotationPreview>({
    queryKey: [EP.QUOTATION.PREVIEW, body],
    queryFn: () => rootApiService.post(EP.QUOTATION.PREVIEW, body),
    enabled: Boolean(
      body &&
      (body.customerId || body.opportunityId) &&
      body.lines.length &&
      body.lines.every((l) => l.productId && l.qty > 0),
    ),
    retry: false,
  });
  return {
    data: q.data,
    isFetching: q.isFetching,
    error: q.error as Error | null,
  };
};

/** Thao tác trên báo giá: submit, approve, return, recall, sent, accept, reject, extend, revise, order. */
export const useQuotationAction = () =>
  useApiMutation(
    ({
      id,
      action,
      body,
      method = "PUT",
    }: {
      id: string;
      action: string;
      body?: unknown;
      method?: "PUT" | "POST";
    }) =>
      method === "POST"
        ? rootApiService.post<Msg>(EP.QUOTATION.ACTION(id, action), body ?? {})
        : rootApiService.put<Msg>(EP.QUOTATION.ACTION(id, action), body ?? {}),
    {
      invalidate: [
        ...quotationHooks.keys,
        ...opportunityHooks.keys,
        [EP.SALES_ORDER.PAGINATION],
      ],
    },
  );

// ---------- Đơn hàng ----------
export const orderHooks = createCrudHooks<
  SalesOrderDto,
  OrderFilterDto,
  SaveOrderDto & { id?: string }
>(EP.SALES_ORDER);

export const useOrderAction = () =>
  useApiMutation(
    ({ id, action, body }: { id: string; action: string; body?: unknown }) =>
      rootApiService.put<Msg>(EP.SALES_ORDER.ACTION(id, action), body ?? {}),
    {
      invalidate: [
        ...orderHooks.keys,
        ...opportunityHooks.keys,
        ...customerHooks.keys,
      ],
    },
  );
