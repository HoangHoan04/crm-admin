import {
  API,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/knowledge`;
const LIST = `${EP}/pagination`;
const VISIBILITY = [
  { value: "internal", label: "Chỉ nhân viên" },
  { value: "public", label: "Khách xem được" },
];
const blank = {
  title: "",
  slug: "",
  category: "",
  content: "",
  keywords: "",
  visibility: "internal",
  isActive: true,
};

function ArticleForm({ row, onClose }: { row: any; onClose: () => void }) {
  const [f, setF] = useState({
    ...blank,
    ...Object.fromEntries(
      Object.keys(blank).map((k) => [k, row[k] ?? (blank as any)[k]]),
    ),
  });
  const set = (v: Partial<typeof blank>) => setF({ ...f, ...v });
  const act = useAct([[LIST], [`${EP}/categories`]]);
  const cats = useGet<any>(`${EP}/categories`);
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={row.id ? "Sửa bài" : "Thêm bài"}
      disabled={!f.title.trim() || !f.content.trim()}
      onSubmit={() =>
        act.mutate({
          method: row.id ? "put" : "post",
          url: row.id ? `${EP}/${row.id}` : EP,
          body: { ...f, slug: f.slug || undefined },
        })
      }
    >
      <Field label="Tiêu đề" required>
        <Input
          maxLength={255}
          value={f.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </Field>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Chủ đề">
          <Input
            list="kb-categories"
            maxLength={100}
            value={f.category}
            onChange={(e) => set({ category: e.target.value })}
          />
          <datalist id="kb-categories">
            {(cats.data?.data ?? []).map((c: string) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field label="Ai xem được">
          <NativeSelect
            value={f.visibility}
            options={VISIBILITY}
            onChange={(v) => set({ visibility: v || "internal" })}
          />
        </Field>
      </div>
      <Field
        label="Nội dung"
        required
        hint="Dòng bắt đầu bằng ## là tiêu đề nhỏ, bằng dấu - là gạch đầu dòng. Đặt chữ giữa **hai dấu sao** để in đậm."
      >
        <Textarea
          rows={12}
          maxLength={50000}
          value={f.content}
          onChange={(e) => set({ content: e.target.value })}
        />
      </Field>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Từ khóa thêm" hint="Từ khách hay hỏi mà bài không có">
          <Input
            maxLength={500}
            value={f.keywords}
            onChange={(e) => set({ keywords: e.target.value })}
          />
        </Field>
        <Field label="Địa chỉ trang" hint="Để trống thì lấy theo tiêu đề">
          <Input
            maxLength={150}
            value={f.slug}
            placeholder="doi-tra-hang"
            onChange={(e) => set({ slug: e.target.value })}
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.isActive}
          onChange={(e) => set({ isActive: e.target.checked })}
        />
        Đang dùng
      </label>
    </FormDialog>
  );
}

/** Kho kiến thức: câu mẫu cho nhân viên và trang khách tự tra cứu (K-07). */
export default function KnowledgePage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [where, setWhere] = useState<any>({});
  const q = usePaged<any>(LIST, { ...page, where });
  const cats = useGet<any>(`${EP}/categories`);
  const act = useAct([[LIST], [`${EP}/categories`]]);
  const [row, setRow] = useState<any>(null);
  const filter = (v: object) => {
    setPage({ ...page, skip: 0 });
    setWhere({ ...where, ...v });
  };
  const columns: TableColumn<any>[] = [
    {
      field: "title",
      header: "Tiêu đề",
      width: 300,
      body: (r) => (
        <>
          <div className="font-medium">{r.title}</div>
          {!r.isActive && (
            <div className="text-xs text-muted-foreground">Đã tắt</div>
          )}
        </>
      ),
    },
    { field: "category", header: "Chủ đề", width: 150 },
    {
      field: "visibility",
      header: "Ai xem được",
      width: 140,
      body: (r) => VISIBILITY.find((v) => v.value === r.visibility)?.label,
    },
    { field: "useCount", header: "Nhân viên dùng", width: 130 },
    { field: "viewCount", header: "Khách xem", width: 110 },
    {
      field: "helpfulYes",
      header: "Có ích / chưa",
      width: 120,
      body: (r) => `${r.helpfulYes} / ${r.helpfulNo}`,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có bài nào"
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setRow({})}>
              <Plus className="size-4" /> Thêm bài
            </Button>
            <Input
              className="w-56"
              aria-label="Tìm bài"
              placeholder="Tìm trong bài"
              onChange={(e) =>
                filter({ keyword: e.target.value.trim() || undefined })
              }
            />
            <NativeSelect
              value={where.visibility}
              placeholder="Mọi người xem"
              options={VISIBILITY}
              onChange={(v) => filter({ visibility: v || undefined })}
            />
            <NativeSelect
              value={where.category}
              placeholder="Mọi chủ đề"
              options={(cats.data?.data ?? []).map((c: string) => ({
                value: c,
                label: c,
              }))}
              onChange={(v) => filter({ category: v || undefined })}
            />
          </div>
        }
        actions={[
          {
            key: "open",
            icon: <ExternalLink className="size-3.5" />,
            tooltip: "Mở trang khách xem",
            visible: (r) => r.visibility === "public" && r.isActive,
            onClick: (r) => window.open(r.url, "_blank", "noopener"),
          },
          {
            key: "edit",
            icon: <Pencil className="size-3.5" />,
            tooltip: "Sửa",
            onClick: (r) => setRow(r),
          },
          {
            key: "delete",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa",
            onClick: (r) => {
              if (confirm(`Xóa bài "${r.title}"?`))
                void act
                  .mutate({ method: "delete", url: `${EP}/${r.id}` })
                  .catch(() => undefined);
            },
          },
        ]}
      />
      {row && <ArticleForm row={row} onClose={() => setRow(null)} />}
    </BaseView>
  );
}
