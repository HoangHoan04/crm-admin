import { DNC_SOURCE, MSG_CHANNEL, opts } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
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
import { useAct, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.DNC;
const CH = [...opts(MSG_CHANNEL), { label: "Mọi kênh", value: "all" }];

export default function DncPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [kw, setKw] = useState("");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: { keyword: kw || undefined },
  });
  const [dlg, setDlg] = useState<"add" | "import" | null>(null);
  const [f, setF] = useState({
    channel: "all",
    address: "",
    source: "customer_request",
    note: "",
    addresses: "",
  });
  const [imported, setImported] = useState<any>(null);
  const act = useAct(
    [[EP.PAGINATION]],
    (r) => r?.data?.added !== undefined && setImported(r.data),
  );
  const columns: TableColumn<any>[] = [
    { field: "address", header: "Số điện thoại / email", width: 220 },
    {
      field: "channel",
      header: "Kênh",
      width: 130,
      body: (r) =>
        r.channel === "all" ? (
          "Mọi kênh"
        ) : (
          <CrmTag items={MSG_CHANNEL} code={r.channel} />
        ),
    },
    {
      field: "source",
      header: "Nguồn",
      width: 170,
      body: (r) => <CrmTag items={DNC_SOURCE} code={r.source} />,
    },
    { field: "note", header: "Ghi chú", width: 240 },
    {
      field: "createdDate",
      header: "Thêm lúc",
      width: 150,
      body: (r) => dmyhm(r.createdDate),
    },
  ];
  return (
    <BaseView>
      {imported && (
        <div className="mb-3 rounded-md border p-3 text-sm">
          Lần nhập vừa rồi: thêm {imported.added}, bỏ qua {imported.skipped}{" "}
          dòng trùng hoặc sai.
        </div>
      )}
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "d",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa khỏi danh sách",
            severity: "danger",
            onClick: (r) =>
              act.mutate({ method: "delete", url: EP.DELETE(r.id) }),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setDlg("add")}>
              <Plus className="size-3.5" /> Thêm
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDlg("import")}
            >
              <Upload className="size-3.5" /> Nhập danh sách
            </Button>
            <Input
              className="h-9 w-56"
              placeholder="Tìm số hoặc email"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
            />
          </div>
        }
      />
      <FormDialog
        open={!!dlg}
        onOpenChange={(o) => !o && setDlg(null)}
        title={
          dlg === "add"
            ? "Thêm vào danh sách không quảng cáo"
            : "Nhập danh sách không quảng cáo"
        }
        description="Số điện thoại được chuẩn hóa, nên +84 912… và 0912… là một."
        disabled={dlg === "add" ? !f.address.trim() : !f.addresses.trim()}
        onSubmit={() =>
          dlg === "add"
            ? act.mutate({
                method: "post",
                url: EP.ROOT,
                body: {
                  channel: f.channel,
                  address: f.address,
                  source: f.source,
                  note: f.note || undefined,
                },
              })
            : act.mutate({
                method: "post",
                url: EP.IMPORT,
                body: {
                  channel: f.channel,
                  source: f.source,
                  addresses: f.addresses,
                },
              })
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kênh">
            <NativeSelect
              value={f.channel}
              onChange={(v) => setF({ ...f, channel: v || "all" })}
              options={CH}
              placeholder="Mọi kênh"
            />
          </Field>
          <Field label="Nguồn">
            <NativeSelect
              value={f.source}
              onChange={(v) => setF({ ...f, source: v || "customer_request" })}
              options={opts(DNC_SOURCE)}
              placeholder="Khách yêu cầu"
            />
          </Field>
        </div>
        {dlg === "add" ? (
          <>
            <Field label="Số điện thoại hoặc email" required>
              <Input
                value={f.address}
                onChange={(e) => setF({ ...f, address: e.target.value })}
              />
            </Field>
            <Field label="Ghi chú">
              <Input
                value={f.note}
                onChange={(e) => setF({ ...f, note: e.target.value })}
              />
            </Field>
          </>
        ) : (
          <Field
            label="Danh sách"
            required
            hint="Mỗi dòng một số hoặc email; chấp nhận dấu phẩy."
          >
            <Textarea
              rows={8}
              value={f.addresses}
              onChange={(e) => setF({ ...f, addresses: e.target.value })}
            />
          </Field>
        )}
      </FormDialog>
    </BaseView>
  );
}
