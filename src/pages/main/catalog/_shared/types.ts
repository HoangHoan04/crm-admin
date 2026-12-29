import type { FormField } from "@/components/layout/FormCustom";
import type { FilterField } from "@/components/layout/FilterCustom";
import type { TableColumn } from "@/components/layout/TableCustom";
import type { CatalogDto } from "@/dto";
import type { createCrudHooks } from "@/hooks/_crud";
import type { CatalogFilterDto, SaveCatalogDto } from "@/dto";
import type React from "react";

export interface CatalogRoutes {
  path: string;
  children: {
    ADD: { path: string };
    EDIT: { path: string };
    DETAIL: { path: string };
  };
}

/** Cấu hình một màn hình danh mục. Mỗi danh mục chỉ khai báo phần khác nhau. */
export interface CatalogConfig {
  noun: string;
  entityType: string;
  routes: CatalogRoutes;
  hooks: ReturnType<
    typeof createCrudHooks<CatalogDto, CatalogFilterDto, SaveCatalogDto>
  >;
  extraColumns?: TableColumn<CatalogDto>[];
  extraFilters?: FilterField[];
  /** Trả về các trường thêm vào form (useFormFields để dùng hook select-box). */
  useExtraFields?: (isEdit: boolean, current?: CatalogDto) => FormField[];
  extraInfo?: (row: CatalogDto) => { label: string; value: React.ReactNode }[];
  /** Khối thêm ở trang chi tiết. */
  DetailExtra?: React.ComponentType<{ row: CatalogDto }>;
  defaultValues?: Partial<CatalogDto>;
  /** Chuyển giá trị form trước khi gửi (ví dụ đổi chuỗi sang số). */
  toPayload?: (values: Record<string, any>) => Record<string, any>;
  sortByOrder?: boolean;
}
