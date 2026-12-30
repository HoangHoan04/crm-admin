import type { BaseDto } from "./common";

export interface SelectOption {
  id: string;
  label: string;
  value: string;
  code?: string;
  name?: string;
}

// ---------- Danh mục ----------
export interface CatalogDto extends BaseDto {
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  managedByWms?: boolean;
  channel?: string;
  appliesTo?: string;
  parentId?: string | null;
  managerEmployeeId?: string | null;
  stageOrder?: number;
  stageType?: string;
  probability?: number | string;
  entryCriteria?: string;
}

export interface CatalogFilterDto {
  code?: string;
  name?: string;
  isActive?: boolean;
}

export type SaveCatalogDto = Partial<CatalogDto> & { id?: string };

export interface SalesStageOption extends SelectOption {
  code: string;
  stageOrder: number;
  stageType: "open" | "won" | "lost";
  probability: string | number;
}

// ---------- Nhân viên (rút gọn) ----------
export interface EmployeeRef {
  id: string;
  code: string;
  fullName: string;
}

// ---------- Khách hàng ----------
export interface ContactDto extends BaseDto {
  customerId: string | null;
  fullName: string;
  jobTitle?: string;
  buyingRole?: string;
  phone?: string;
  email?: string;
  isPrimary: boolean;
}

export interface CustomerDto extends BaseDto {
  code: string;
  name: string;
  customerType: "company" | "individual";
  taxCode?: string;
  customerGroupId?: string;
  territoryId?: string;
  leadSourceId?: string;
  ownerEmployeeId: string;
  parentCustomerId?: string;
  channelRole: string;
  rank?: string;
  phone?: string;
  email?: string;
  industry?: string;
  address?: string;
  isActive: boolean;
  ownerEmployee?: EmployeeRef;
  customerGroup?: CatalogDto;
  territory?: CatalogDto;
  leadSource?: CatalogDto;
  contacts?: ContactDto[];
}

export type SaveCustomerDto = Partial<CustomerDto> & { id?: string };

export interface CustomerFilterDto {
  code?: string;
  name?: string;
  taxCode?: string;
  phone?: string;
  customerType?: string;
  customerGroupId?: string;
  territoryId?: string;
  ownerEmployeeId?: string;
  channelRole?: string;
  isActive?: boolean;
}

export interface DuplicateMatch {
  source: "customer" | "contact" | "lead";
  id: string;
  code?: string;
  name: string;
  matchedBy: ("phone" | "email" | "taxCode")[];
}

export interface CreateResult {
  id: string;
  code: string;
  duplicates?: DuplicateMatch[];
}

export type SaveContactDto = Partial<ContactDto> & { id?: string };

// ---------- Tiềm năng ----------
export interface LeadDto extends BaseDto {
  code: string;
  fullName: string;
  companyName?: string;
  taxCode?: string;
  jobTitle?: string;
  phone?: string;
  email?: string;
  need?: string;
  expectedAmount?: number | string;
  leadSourceId: string;
  campaignId?: string;
  ownerEmployeeId?: string;
  score: number;
  rating?: string;
  signals?: string[];
  bant?: {
    budget?: string;
    authority?: string;
    need?: string;
    timeline?: string;
  };
  territoryId?: string;
  productId?: string;
  autoAssign?: boolean;
  status: string;
  disqualifyReasonId?: string;
  nurtureUntil?: string;
  firstContactDueAt?: string;
  firstContactedAt?: string;
  convertedAt?: string;
  convertedCustomerId?: string;
  convertedContactId?: string;
  convertedOpportunityId?: string;
  leadSource?: CatalogDto;
  ownerEmployee?: EmployeeRef;
  disqualifyReason?: CatalogDto;
  duplicates?: DuplicateMatch[];
}

export type SaveLeadDto = Partial<LeadDto> & { id?: string };

export interface LeadFilterDto {
  keyword?: string;
  status?: string;
  leadSourceId?: string;
  ownerEmployeeId?: string;
  rating?: string;
  overdueFirstContact?: boolean;
}

export interface ConvertLeadDto {
  existingCustomerId?: string;
  existingContactId?: string;
  newCustomer?: Partial<CustomerDto>;
  newContact?: Partial<ContactDto>;
  opportunity?: {
    name?: string;
    salesStageId?: string;
    amount?: number;
    expectedCloseDate: string;
  };
}

// ---------- Cơ hội ----------
export interface StageLogDto {
  id: string;
  fromStageId?: string;
  toStageId: string;
  changedAt: string;
  changedBy: string;
  amount: number | string;
  probability: number | string;
  note?: string;
}

export interface OpportunityDto extends BaseDto {
  code: string;
  name: string;
  customerId: string;
  contactId?: string;
  salesStageId: string;
  opportunityType: string;
  amount: number | string;
  probability: number | string;
  forecastCategory: string;
  expectedCloseDate: string;
  closeDateChangeCount: number;
  nextStep?: string;
  nextStepDate?: string;
  ownerEmployeeId: string;
  leadSourceId?: string;
  status: "open" | "won" | "lost";
  closedAt?: string;
  lostReasonId?: string;
  competitor?: string;
  weightedAmount?: number;
  customer?: CustomerDto;
  contact?: ContactDto;
  salesStage?: CatalogDto;
  ownerEmployee?: EmployeeRef;
  lostReason?: CatalogDto;
  stageLogs?: StageLogDto[];
}

export type SaveOpportunityDto = Partial<OpportunityDto> & { id?: string };

export interface OpportunityFilterDto {
  keyword?: string;
  customerId?: string;
  salesStageId?: string;
  ownerEmployeeId?: string;
  status?: string;
  closeFrom?: string;
  closeTo?: string;
}

export interface ForecastBucket {
  month: string;
  count: number;
  pipeline: number;
  weighted: number;
  commit: number;
  bestCase: number;
  won: number;
}

export interface ForecastResult {
  months: ForecastBucket[];
  total: ForecastBucket;
}

// ---------- CRM-05: bán hàng ----------
export interface ProductOption extends SelectOption {
  code: string;
  name: string;
  uomCode: string;
  vatRate: string | number;
  standardCost?: string | number;
  /** Tồn bán được do Kho vận báo; null là chưa nối hoặc chưa có số. */
  available?: number | null;
  isService?: boolean;
}

export interface ApprovalRuleDto {
  id?: string;
  level: number;
  name: string;
  maxDiscountPercent: number | string;
  approverRoleCode?: string | null;
}

export interface PriceListItemDto {
  id?: string;
  productId: string;
  uomCode?: string;
  minQty?: number | string;
  unitPrice: number | string;
  floorPrice?: number | string | null;
  product?: { code: string; name: string; uomCode: string };
}

export interface PriceListDto extends BaseDto {
  code: string;
  name: string;
  currency: string;
  validFrom: string;
  validTo?: string | null;
  customerGroupId?: string | null;
  customerId?: string | null;
  status: string;
  approvedAt?: string;
  customer?: CustomerDto;
  customerGroup?: CatalogDto;
  items?: PriceListItemDto[];
}

export interface SavePriceListDto {
  code?: string;
  name: string;
  validFrom: string;
  validTo?: string;
  customerGroupId?: string;
  customerId?: string;
  items: PriceListItemDto[];
}

export interface CreditSummaryDto {
  credit: {
    creditLimit: string;
    controlLevel: string;
    effectiveFrom: string;
    maxOverdueDays: number;
  } | null;
  exposure: number;
  available: number | null;
  history?: {
    id: string;
    creditLimit: string;
    controlLevel: string;
    effectiveFrom: string;
    approvedBy: string;
  }[];
}

export interface DocLineInput {
  productId: string;
  description?: string;
  qty: number;
  listPrice?: number;
  lineDiscountPercent?: number;
  taxRate?: number;
  overDeliveryPercent?: number;
}

export interface QuotationLineDto extends BaseDto {
  lineNo: number;
  productId: string;
  description: string;
  uomCode: string;
  qty: string | number;
  listPrice: string | number;
  floorPrice?: string | number | null;
  lineDiscountPercent: string | number;
  lineAmount: string | number;
  allocatedOrderDiscount: string | number;
  netAmount: string | number;
  taxRate: string | number;
  taxAmount: string | number;
  product?: { code: string; name: string };
}

export interface ApprovalLogDto {
  id: string;
  action: string;
  stepNo: number;
  actorName?: string;
  actedAt: string;
  comment?: string;
}

export interface QuotationDto extends BaseDto {
  redeemPoints?: number;
  code: string;
  revision: number;
  supersedesId?: string;
  opportunityId?: string;
  customerId: string;
  contactId?: string;
  ownerEmployeeId: string;
  quoteDate: string;
  validUntil: string;
  status: string;
  grossAmount: string | number;
  lineDiscountAmount: string | number;
  orderDiscountPercent: string | number;
  orderDiscountAmount: string | number;
  netAmount: string | number;
  taxAmount: string | number;
  grandTotal: string | number;
  totalDiscountPercent: string | number;
  belowFloor: boolean;
  requiredApprovalLevel: number;
  requiredApprover?: string | null;
  marginPercent?: number | null;
  note?: string;
  terms?: string;
  customer?: CustomerDto;
  contact?: ContactDto;
  opportunity?: OpportunityDto;
  ownerEmployee?: EmployeeRef;
  lines?: QuotationLineDto[];
  approvals?: ApprovalLogDto[];
  revisions?: {
    id: string;
    revision: number;
    status: string;
    grandTotal: string;
  }[];
}

export interface SaveQuotationDto {
  opportunityId?: string;
  customerId?: string;
  contactId?: string;
  quoteDate?: string;
  validUntil: string;
  redeemPoints?: number;
  orderDiscountPercent?: number;
  note?: string;
  terms?: string;
  lines: DocLineInput[];
}

export interface QuotationPreview {
  grossAmount: number;
  lineDiscountAmount: number;
  orderDiscountAmount: number;
  netAmount: number;
  taxAmount: number;
  grandTotal: number;
  promotionAmount?: number;
  redeemAmount?: number;
  promotions?: {
    promotionId: string;
    name: string;
    amount: number;
    couponCode?: string | null;
  }[];
  promotionHints?: {
    name: string;
    productId: string;
    productName: string;
    qty: number;
  }[];
  rejectedCodes?: { code: string; reason: string }[];
  totalDiscountPercent: number;
  belowFloor: boolean;
  requiredApprovalLevel: number;
  lines: {
    listPrice: number;
    floorPrice?: number | null;
    taxRate: number;
    netAmount: number;
    effectiveUnitPrice: number;
    belowFloor: boolean;
  }[];
}

export interface QuotationFilterDto {
  keyword?: string;
  status?: string;
  customerId?: string;
  opportunityId?: string;
  ownerEmployeeId?: string;
  awaitingMyApproval?: boolean;
}

export interface SalesOrderLineDto extends BaseDto {
  lineNo: number;
  productId: string;
  description: string;
  uomCode: string;
  qty: string | number;
  listPrice: string | number;
  unitPrice: string | number;
  discountAmount: string | number;
  lineDiscountPercent?: string | number | null;
  netAmount: string | number;
  taxRate: string | number;
  taxAmount: string | number;
  deliveredQty: string | number;
  overDeliveryPercent: string | number;
  reservedQty?: string | number | null;
  shortageQty?: string | number | null;
  available?: number | null;
  product?: { code: string; name: string; isService?: boolean };
}

export interface SalesOrderDto extends BaseDto {
  wmsNo?: string;
  wmsManaged?: boolean;
  redeemPoints?: number;
  orderDiscountPercent?: string | number;
  promotions?: {
    promotionId: string;
    name: string;
    amount: number;
    couponCode?: string | null;
  }[];
  promotionAmount?: string | number;
  couponCodes?: string[];
  code: string;
  channel: string;
  customerId: string;
  contactId?: string;
  quotationId?: string;
  opportunityId?: string;
  ownerEmployeeId: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  shipToAddress?: string;
  paymentTermId?: string;
  status: string;
  holdReason?: string;
  holdNote?: string;
  deliveryStatus: string;
  billingStatus: string;
  grossAmount: string | number;
  discountAmount: string | number;
  netAmount: string | number;
  taxAmount: string | number;
  grandTotal: string | number;
  depositAmount: string | number;
  closeReason?: string;
  note?: string;
  customer?: CustomerDto;
  contact?: ContactDto;
  quotation?: QuotationDto;
  ownerEmployee?: EmployeeRef;
  paymentTerm?: CatalogDto & { depositPercent: string; creditDays: number };
  lines?: SalesOrderLineDto[];
  approvals?: ApprovalLogDto[];
  credit?: CreditSummaryDto;
}

export interface SaveOrderDto {
  customerId: string;
  contactId?: string;
  opportunityId?: string;
  orderDate?: string;
  expectedDeliveryDate?: string;
  shipToAddress?: string;
  paymentTermId?: string;
  redeemPoints?: number;
  orderDiscountPercent?: number;
  couponCodes?: string[];
  note?: string;
  lines: DocLineInput[];
}

export interface OrderFilterDto {
  keyword?: string;
  status?: string;
  customerId?: string;
  ownerEmployeeId?: string;
  deliveryStatus?: string;
}

// ---------- CRM-06: chăm sóc khách hàng ----------
export type WeeklyHours = Record<string, [string, string][]>;

export interface BusinessCalendarDto extends CatalogDto {
  timezone: string;
  weeklyHours: WeeklyHours;
  holidays?: { id: string; holidayDate: string; name: string }[];
}

export interface SlaPolicyDto extends CatalogDto {
  priority: string;
  firstResponseMinutes: number;
  resolutionMinutes: number;
  warnAtPercent: string | number;
  businessCalendarId: string;
  calendar?: BusinessCalendarDto;
}

export interface SlaInfo {
  state: "ok" | "warning" | "breached" | "paused" | "met" | "missed";
  usedPercent: number;
  remainingMinutes: number;
}

export interface TicketCommentDto {
  id: string;
  kind: "reply" | "internal" | "auto" | "customer" | "system";
  body: string;
  authorName?: string;
  createdDate: string;
}

export interface TicketDto extends BaseDto {
  code: string;
  customerId: string;
  contactId?: string;
  salesOrderId?: string;
  productId?: string;
  serialNo?: string;
  parentTicketId?: string;
  ticketType: string;
  channel: string;
  priority: string;
  subject: string;
  description?: string;
  slaPolicyId: string;
  assigneeEmployeeId?: string;
  status: string;
  waitingFor?: string;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  pausedMinutes: number;
  firstRespondedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  reopenCount: number;
  rootCause?: string;
  resolution?: string;
  csatScore?: number;
  csatComment?: string;
  customer?: CustomerDto;
  contact?: ContactDto;
  salesOrder?: { id: string; code: string };
  product?: { id: string; code: string; name: string };
  slaPolicy?: SlaPolicyDto;
  assignee?: EmployeeRef;
  sla?: { firstResponse: SlaInfo; resolution: SlaInfo };
  comments?: TicketCommentDto[];
  pauses?: {
    id: string;
    pausedAt: string;
    resumedAt?: string;
    reason: string;
    businessMinutes: number;
  }[];
  children?: { id: string; code: string; status: string; subject: string }[];
  parent?: { id: string; code: string; status: string; subject: string } | null;
  canReopen?: boolean;
  reopenDays?: number;
}

export interface TicketFilterDto {
  keyword?: string;
  status?: string;
  openOnly?: boolean;
  priority?: string;
  ticketType?: string;
  customerId?: string;
  assigneeEmployeeId?: string;
  unassigned?: boolean;
  slaState?: string;
}

export interface SaveTicketDto {
  customerId: string;
  contactId?: string;
  salesOrderId?: string;
  productId?: string;
  serialNo?: string;
  parentTicketId?: string;
  ticketType: string;
  channel: string;
  priority: string;
  subject: string;
  description?: string;
  assigneeEmployeeId?: string;
  receivedAt?: string;
}

export interface TicketSummaryDto {
  open: number;
  unassigned: number;
  waiting: number;
  breached: number;
  resolved30: number;
  onTimePercent: number | null;
  csat30: number | null;
}
