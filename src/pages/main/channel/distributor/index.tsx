import { ROUTES } from "@/common/constants";
import { STOCK_POLICY, opts } from "@/common/enums";
import {
  CrmTag,
  Field,
  FormDialog,
  NativeSelect,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAct, useGet } from "@/hooks/_api";
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Plus } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.DISTRIBUTOR;
const R = ROUTES.MAIN.CHANNEL.children.DISTRIBUTOR;

export default function DistributorListPage() {
  const router = useRouter();
  const { data, isLoading } = useGet<{ data: any[] }>(EP.ROOT);
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [parent, setParent] = useState("");
  const [policy, setPolicy] = useState("warn");
  const act = useAct([[EP.ROOT], [EP.SELECT_BOX]]);
  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Nhà phân phối</CardTitle>
            <p className="text-sm text-muted-foreground">
              Bán cho nhà phân phối chưa phải hàng tới người dùng: theo dõi tồn
              và tốc độ bán ra của từng nhà phân phối.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setWho(null);
              setParent("");
              setOpen(true);
            }}
          >
            <Plus className="size-3.5" /> Khai báo nhà phân phối
          </Button>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-1">Nhà phân phối</th>
                <th>Cấp</th>
                <th>Cấp trên</th>
                <th>Điểm bán</th>
                <th>Đơn vượt tồn</th>
              </tr>
            </thead>
            <tbody>
              {(data?.data ?? []).map((d) => (
                <tr
                  key={d.id}
                  className="cursor-pointer border-t hover:bg-muted"
                  onClick={() =>
                    router.push(
                      R.children.DETAIL.path.replace(":id", d.customerId),
                    )
                  }
                >
                  <td className="py-2 font-medium">
                    {d.customer?.code} - {d.customer?.name}
                  </td>
                  <td>{d.level}</td>
                  <td>{d.parentDistributor?.name ?? "—"}</td>
                  <td>{d.outletCount}</td>
                  <td>
                    <CrmTag items={STOCK_POLICY} code={d.stockPolicy} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Khai báo nhà phân phối"
        description="Chọn một khách hàng có sẵn. Giao hàng cho khách này từ đơn hàng công ty sẽ tự ghi nhập vào sổ tồn của họ."
        disabled={!who}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              customerId: who!.id,
              parentDistributorId: parent || undefined,
              stockPolicy: policy,
            },
          })
        }
      >
        <Field label="Khách hàng" required>
          <SubjectPicker type="customer" value={who} onChange={setWho} />
        </Field>
        <Field label="Nhà phân phối cấp trên" hint="Bỏ trống nếu là cấp 1">
          <NativeSelect
            value={parent}
            onChange={setParent}
            options={(data?.data ?? []).map((d) => ({
              label: d.customer?.name,
              value: d.customerId,
            }))}
            placeholder="Không có"
          />
        </Field>
        <Field label="Đơn bán ra vượt tồn">
          <NativeSelect
            value={policy}
            onChange={(v) => setPolicy(v || "warn")}
            options={opts(STOCK_POLICY)}
            placeholder="Cảnh báo"
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
