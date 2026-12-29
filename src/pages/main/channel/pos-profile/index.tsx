import {
  ActiveTag,
  Field,
  FormDialog,
  money,
  PagedTable,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Edit, Plus, Power } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.POS_PROFILE;

export default function PosProfilePage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: {},
  });
  const [edit, setEdit] = useState<any>(undefined);
  const [f, setF] = useState({
    code: "",
    name: "",
    warehouseCode: "",
    priceListId: "",
    cashVarianceLimit: "0",
  });
  const act = useAct([[EP.PAGINATION], [EP.SELECT_BOX]]);
  const openEdit = (r: any | null) => {
    setF(
      r
        ? {
            code: r.code,
            name: r.name,
            warehouseCode: r.warehouseCode ?? "",
            priceListId: r.priceListId ?? "",
            cashVarianceLimit: String(Number(r.cashVarianceLimit)),
          }
        : {
            code: "",
            name: "",
            warehouseCode: "",
            priceListId: "",
            cashVarianceLimit: "20000",
          },
    );
    setEdit(r);
  };
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 110 },
    { field: "name", header: "Tên quầy", width: 240 },
    { field: "warehouseCode", header: "Kho", width: 110 },
    {
      field: "cashVarianceLimit",
      header: "Chênh lệch cho phép",
      width: 170,
      body: (r) => money(r.cashVarianceLimit),
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 140,
      body: (r) => <ActiveTag isActive={r.isActive} />,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Sửa",
            severity: "info",
            onClick: (r) => openEdit(r),
          },
          {
            key: "p",
            icon: <Power className="size-3.5" />,
            tooltip: "Bật/tắt",
            severity: "warning",
            onClick: (r) =>
              act.mutate({
                method: "put",
                url: r.isActive ? EP.DEACTIVATE(r.id) : EP.ACTIVATE(r.id),
              }),
          },
        ]}
        toolbar={
          <Button size="sm" onClick={() => openEdit(null)}>
            <Plus className="size-3.5" /> Thêm quầy
          </Button>
        }
      />
      <FormDialog
        open={edit !== undefined}
        onOpenChange={(o) => !o && setEdit(undefined)}
        title={edit ? `Sửa quầy ${edit.code}` : "Thêm quầy"}
        description="Giá bán lấy từ bảng giá đã duyệt (theo khách, loại khách rồi bảng chung). Mỗi quầy có một khách lẻ riêng cho hóa đơn không ghi tên."
        disabled={!f.code.trim() || !f.name.trim()}
        onSubmit={() => {
          const body = {
            code: f.code,
            name: f.name,
            warehouseCode: f.warehouseCode || undefined,
            cashVarianceLimit: Number(f.cashVarianceLimit || 0),
          };
          return edit
            ? act.mutate({ method: "patch", url: EP.UPDATE(edit.id), body })
            : act.mutate({ method: "post", url: EP.CREATE, body });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Mã" required>
            <Input
              value={f.code}
              onChange={(e) => setF({ ...f, code: e.target.value })}
            />
          </Field>
          <Field
            label="Mã kho xuất"
            hint="Trùng mã kho bên Kho vận; trống thì dùng kho mặc định"
          >
            <Input
              value={f.warehouseCode}
              onChange={(e) => setF({ ...f, warehouseCode: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Tên quầy" required>
          <Input
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </Field>
        <Field
          label="Chênh lệch tiền mặt cho phép khi đóng ca"
          hint="Vượt mức này thì thu ngân phải ghi lý do (QT-67)"
        >
          <Input
            type="number"
            value={f.cashVarianceLimit}
            onChange={(e) => setF({ ...f, cashVarianceLimit: e.target.value })}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
