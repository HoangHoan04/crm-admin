import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { ReactNode } from "react";

/** Bảng có phân trang theo skip/take, dùng chung cho các màn danh sách đơn giản. */
export function PagedTable<T extends Record<string, any>>({
  data,
  total,
  loading,
  columns,
  actions,
  page,
  onPage,
  toolbar,
  emptyText = "Chưa có dữ liệu",
}: {
  data: T[];
  total: number;
  loading?: boolean;
  columns: TableColumn<T>[];
  actions?: RowAction<T>[];
  page: { skip: number; take: number };
  onPage: (p: { skip: number; take: number }) => void;
  toolbar?: ReactNode;
  emptyText?: string;
}) {
  return (
    <TableCustom<T>
      data={data}
      columns={columns}
      loading={loading}
      rowActions={actions}
      stripedRows
      showGridlines
      scrollable
      emptyText={emptyText}
      pagination={{
        current: Math.floor(page.skip / page.take) + 1,
        pageSize: page.take,
        total,
        showTotal: true,
      }}
      onPageChange={(p, size) => onPage({ skip: (p - 1) * size, take: size })}
      toolbar={
        toolbar
          ? { show: true, align: "between", leftContent: toolbar }
          : undefined
      }
    />
  );
}

/** Ô số liệu nhỏ trên đầu màn hình; bấm được để lọc nhanh. */
export function StatTiles({
  items,
}: {
  items: {
    label: string;
    value: ReactNode;
    tone?: string;
    active?: boolean;
    onClick?: () => void;
  }[];
}) {
  return (
    <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((t) => (
        <button
          key={t.label}
          type="button"
          onClick={t.onClick}
          disabled={!t.onClick}
          className={`rounded-lg border p-3 text-left ${t.onClick ? "hover:border-primary" : ""} ${t.active ? "border-primary bg-primary/5" : ""}`}
        >
          <div className="text-xs text-muted-foreground">{t.label}</div>
          <div className={`text-xl font-bold ${t.tone ?? ""}`}>{t.value}</div>
        </button>
      ))}
    </div>
  );
}

/** Nút lọc nhanh dạng viên thuốc. */
export function QuickFilters<K extends string>({
  items,
  value,
  onChange,
}: {
  items: [K, string][];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          className={`rounded-full border px-3 py-1 text-sm ${value === k ? "border-primary bg-primary/10 font-semibold text-primary" : "hover:border-primary"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
