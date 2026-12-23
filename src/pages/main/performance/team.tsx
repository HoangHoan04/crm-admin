import { API, EmployeeSelect, Field, FormDialog } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

const EP = `${API}/sales-teams`;

function TeamDialog({ team, onClose }: { team?: any; onClose: () => void }) {
  const [f, setF] = useState({
    code: team?.code ?? "",
    name: team?.name ?? "",
    leaderEmployeeId: team?.leaderEmployeeId ?? "",
  });
  const [members, setMembers] = useState<{ id: string; name: string }[]>(
    (team?.members ?? []).map((m: any) => ({
      id: m.employeeId,
      name: m.employee?.fullName,
    })),
  );
  const [pick, setPick] = useState("");
  const emps = useGet<any>(`${API}/employees/select-box`).data as
    any[] | undefined;
  const act = useAct([[EP]]);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={team ? `Sửa nhóm ${team.code}` : "Tạo nhóm bán hàng"}
      description="Mỗi nhân viên chỉ thuộc một nhóm. Trưởng nhóm xem được dữ liệu của cả nhóm."
      disabled={!f.code || !f.name}
      onSubmit={() =>
        act.mutate({
          method: team ? "patch" : "post",
          url: team ? `${EP}/${team.id}` : EP,
          body: {
            ...f,
            leaderEmployeeId: f.leaderEmployeeId || undefined,
            memberIds: members.map((m) => m.id),
          },
        })
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Mã" required>
          <Input
            value={f.code}
            onChange={(e) => setF({ ...f, code: e.target.value })}
          />
        </Field>
        <Field label="Tên" required>
          <Input
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Trưởng nhóm">
        <EmployeeSelect
          value={f.leaderEmployeeId}
          onChange={(v) => setF({ ...f, leaderEmployeeId: v })}
        />
      </Field>
      <Field label="Thành viên">
        <div className="flex gap-2">
          <div className="flex-1">
            <EmployeeSelect value={pick} onChange={setPick} />
          </div>
          <Button
            disabled={!pick || members.some((m) => m.id === pick)}
            onClick={() => {
              const e = emps?.find((x) => x.value === pick);
              setMembers([...members, { id: pick, name: e?.label ?? pick }]);
              setPick("");
            }}
          >
            Thêm
          </Button>
        </div>
      </Field>
      <div className="flex flex-wrap gap-1">
        {members.map((m) => (
          <span
            key={m.id}
            className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm"
          >
            {m.name}
            <button
              type="button"
              onClick={() => setMembers(members.filter((x) => x.id !== m.id))}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
      </div>
    </FormDialog>
  );
}

export default function TeamPage() {
  const { data, isLoading } = useGet<any>(EP);
  const rows: any[] = data?.data ?? [];
  const [edit, setEdit] = useState<any>(undefined);
  const act = useAct([[EP]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 100 },
    { field: "name", header: "Tên nhóm", width: 200 },
    {
      field: "leader",
      header: "Trưởng nhóm",
      width: 180,
      body: (r) => r.leader?.fullName ?? "—",
    },
    {
      field: "members",
      header: "Thành viên",
      width: 420,
      body: (r) =>
        (r.members ?? []).map((m: any) => m.employee?.fullName).join(", ") ||
        "—",
    },
  ];
  return (
    <BaseView>
      <TableCustom<any>
        data={rows}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có nhóm"
        rowActions={[
          {
            key: "e",
            icon: <Pencil className="size-3.5" />,
            tooltip: "Sửa",
            severity: "info",
            onClick: (r) => setEdit(r),
          },
          {
            key: "d",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa",
            severity: "danger",
            onClick: (r) =>
              confirm(`Xóa nhóm ${r.name}?`) &&
              act.mutate({ method: "delete", url: `${EP}/${r.id}` }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button size="sm" onClick={() => setEdit(null)}>
              <Plus className="size-3.5" /> Tạo nhóm
            </Button>
          ),
        }}
      />
      {edit !== undefined && (
        <TeamDialog
          team={edit ?? undefined}
          onClose={() => setEdit(undefined)}
        />
      )}
    </BaseView>
  );
}
