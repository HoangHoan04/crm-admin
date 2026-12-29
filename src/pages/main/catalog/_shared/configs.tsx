import { ROUTES } from "@/common/constants";
import {
  DUE_BASIS,
  enumLabel,
  LEAD_CHANNEL,
  REASON_APPLIES_TO,
  STAGE_TYPE,
  toFormOptions,
} from "@/common/enums";
import { CrmTag, money, percent } from "@/components/crm";
import { paymentTermHooks, productHooks } from "@/hooks/sales";
import { useEmployeeSelectBox } from "@/hooks/employee";
import {
  customerGroupHooks,
  leadSourceHooks,
  reasonCodeHooks,
  salesStageHooks,
  territoryHooks,
  useTerritoryOptions,
} from "@/hooks/catalog";
import { ProductStock } from "./ProductStock";
import type { CatalogConfig } from "./types";

const C = ROUTES.MAIN.CATALOG.children;

export const leadSourceConfig: CatalogConfig = {
  noun: "nguồn tiềm năng",
  entityType: "LeadSourceEntity",
  routes: C.LEAD_SOURCE,
  hooks: leadSourceHooks,
  extraColumns: [
    {
      field: "channel",
      header: "Kênh",
      width: 150,
      body: (r) => <CrmTag items={LEAD_CHANNEL} code={r.channel} />,
    },
  ],
  useExtraFields: () => [
    {
      name: "channel",
      label: "Kênh",
      type: "select",
      required: true,
      options: toFormOptions(LEAD_CHANNEL),
    },
  ],
  extraInfo: (r) => [
    { label: "Kênh", value: enumLabel(LEAD_CHANNEL, r.channel) },
  ],
  defaultValues: { channel: "web" },
};

export const reasonCodeConfig: CatalogConfig = {
  noun: "lý do",
  entityType: "ReasonCodeEntity",
  routes: C.REASON_CODE,
  hooks: reasonCodeHooks,
  extraColumns: [
    {
      field: "appliesTo",
      header: "Dùng cho",
      width: 180,
      body: (r) => <CrmTag items={REASON_APPLIES_TO} code={r.appliesTo} />,
    },
  ],
  useExtraFields: () => [
    {
      name: "appliesTo",
      label: "Dùng cho",
      type: "select",
      required: true,
      options: toFormOptions(REASON_APPLIES_TO),
    },
  ],
  extraInfo: (r) => [
    { label: "Dùng cho", value: enumLabel(REASON_APPLIES_TO, r.appliesTo) },
  ],
  defaultValues: { appliesTo: "lead_disqualify" },
};

export const customerGroupConfig: CatalogConfig = {
  noun: "loại khách hàng",
  entityType: "CustomerGroupEntity",
  routes: C.CUSTOMER_GROUP,
  hooks: customerGroupHooks,
};

function useTerritoryFields(_isEdit: boolean, current?: { id?: string }) {
  const { data: territories } = useTerritoryOptions();
  const { data: employees } = useEmployeeSelectBox();
  return [
    {
      name: "parentId",
      label: "Khu vực cha",
      type: "select" as const,
      options: territories
        .filter((t) => t.value !== current?.id)
        .map((t) => ({ id: t.value, name: t.label })),
    },
    {
      name: "managerEmployeeId",
      label: "Người quản lý",
      type: "select" as const,
      options: (employees as any[]).map((e) => ({
        id: e.value ?? e.id,
        name: e.label ?? e.fullName,
      })),
    },
  ];
}

export const territoryConfig: CatalogConfig = {
  noun: "khu vực",
  entityType: "TerritoryEntity",
  routes: C.TERRITORY,
  hooks: territoryHooks,
  useExtraFields: useTerritoryFields,
};

export const salesStageConfig: CatalogConfig = {
  noun: "giai đoạn cơ hội",
  entityType: "SalesStageEntity",
  routes: C.SALES_STAGE,
  hooks: salesStageHooks,
  sortByOrder: true,
  extraColumns: [
    { field: "stageOrder", header: "Thứ tự", width: 90, align: "center" },
    {
      field: "stageType",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={STAGE_TYPE} code={r.stageType} />,
    },
    {
      field: "probability",
      header: "Xác suất",
      width: 110,
      align: "right",
      body: (r) => percent(r.probability),
    },
  ],
  useExtraFields: () => [
    {
      name: "stageOrder",
      label: "Thứ tự",
      type: "number",
      required: true,
      min: 1,
    },
    {
      name: "stageType",
      label: "Loại giai đoạn",
      type: "select",
      required: true,
      options: toFormOptions(STAGE_TYPE),
    },
    {
      name: "probability",
      label: "Xác suất (%)",
      type: "number",
      required: true,
      min: 0,
      max: 100,
    },
    {
      name: "entryCriteria",
      label: "Điều kiện vào giai đoạn",
      type: "textarea",
      gridColumn: "span 3",
      maxLength: 500,
    },
  ],
  extraInfo: (r) => [
    { label: "Thứ tự", value: r.stageOrder },
    { label: "Loại", value: enumLabel(STAGE_TYPE, r.stageType) },
    { label: "Xác suất", value: percent(r.probability) },
    { label: "Điều kiện vào giai đoạn", value: r.entryCriteria || "—" },
  ],
  defaultValues: { stageType: "open" },
  toPayload: (v) => ({
    ...v,
    stageOrder: v.stageOrder !== undefined ? Number(v.stageOrder) : undefined,
    probability:
      v.probability !== undefined ? Number(v.probability) : undefined,
  }),
};

export const productConfig: CatalogConfig = {
  noun: "hàng hóa",
  entityType: "ProductEntity",
  routes: ROUTES.MAIN.PRICING.children.PRODUCT,
  hooks: productHooks,
  extraColumns: [
    { field: "uomCode", header: "ĐVT", width: 90 },
    {
      field: "vatRate",
      header: "Thuế GTGT",
      width: 110,
      align: "right",
      body: (r: any) => percent(r.vatRate),
    },
    {
      field: "standardCost",
      header: "Giá vốn",
      width: 150,
      align: "right",
      body: (r: any) => money(r.standardCost),
    },
    {
      field: "available",
      header: "Tồn bán được",
      width: 130,
      align: "right",
      body: (r: any) =>
        r.isService
          ? "Dịch vụ"
          : r.available == null
            ? "—"
            : Number(r.available).toLocaleString("vi-VN"),
    },
  ],
  useExtraFields: (_, current) => [
    {
      name: "uomCode",
      label: "Đơn vị tính",
      type: "input",
      disabled: current?.managedByWms,
      required: true,
      maxLength: 50,
      placeholder: "Cái, Bộ, Hộp…",
    },
    {
      name: "vatRate",
      label: "Thuế GTGT (%)",
      type: "number",
      required: true,
      min: 0,
      max: 100,
    },
    {
      name: "warrantyMonths",
      label: "Bảo hành (tháng)",
      type: "number",
      min: 0,
    },
    {
      name: "standardCost",
      label: "Giá vốn chuẩn (₫)",
      type: "number",
      min: 0,
    },
  ],
  extraInfo: (r: any) => [
    { label: "Đơn vị tính", value: r.uomCode },
    { label: "Thuế GTGT", value: percent(r.vatRate) },
    { label: "Giá vốn chuẩn", value: money(r.standardCost) },
    {
      label: "Bảo hành",
      value: r.warrantyMonths ? `${r.warrantyMonths} tháng` : "Không",
    },
  ],
  DetailExtra: ProductStock,
  defaultValues: { vatRate: 10 } as any,
  toPayload: (v) => ({
    ...v,
    warrantyMonths: Number(v.warrantyMonths || 0),
    vatRate:
      v.vatRate !== undefined && v.vatRate !== ""
        ? Number(v.vatRate)
        : undefined,
    standardCost:
      v.standardCost !== undefined && v.standardCost !== ""
        ? Number(v.standardCost)
        : undefined,
  }),
};

export const paymentTermConfig: CatalogConfig = {
  noun: "điều khoản thanh toán",
  entityType: "PaymentTermEntity",
  routes: ROUTES.MAIN.PRICING.children.PAYMENT_TERM,
  hooks: paymentTermHooks,
  extraColumns: [
    {
      field: "depositPercent",
      header: "Đặt cọc",
      width: 100,
      align: "right",
      body: (r: any) => percent(r.depositPercent),
    },
    { field: "creditDays", header: "Số ngày nợ", width: 110, align: "right" },
    {
      field: "dueBasis",
      header: "Tính hạn",
      width: 170,
      body: (r: any) => enumLabel(DUE_BASIS, r.dueBasis),
    },
  ],
  useExtraFields: () => [
    {
      name: "depositPercent",
      label: "Đặt cọc (%)",
      type: "number",
      required: true,
      min: 0,
      max: 100,
    },
    {
      name: "creditDays",
      label: "Số ngày nợ",
      type: "number",
      required: true,
      min: 0,
    },
    {
      name: "dueBasis",
      label: "Tính hạn từ",
      type: "select",
      required: true,
      options: toFormOptions(DUE_BASIS),
    },
  ],
  extraInfo: (r: any) => [
    { label: "Đặt cọc", value: percent(r.depositPercent) },
    { label: "Số ngày nợ", value: r.creditDays },
    { label: "Tính hạn", value: enumLabel(DUE_BASIS, r.dueBasis) },
  ],
  defaultValues: {
    depositPercent: 0,
    creditDays: 30,
    dueBasis: "invoice_date",
  } as any,
  toPayload: (v) => ({
    ...v,
    depositPercent:
      v.depositPercent !== undefined ? Number(v.depositPercent) : undefined,
    creditDays: v.creditDays !== undefined ? Number(v.creditDays) : undefined,
  }),
};
