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
