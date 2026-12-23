import { ROUTES } from "@/common/constants";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import type { RoleSelectBoxDto } from "@/dto";
import { useRoleDetail, useRoleSelectBox } from "@/hooks/role";
import { API_ENDPOINTS } from "@/services/endpoint";
import rootApiService from "@/services/api.service";
import { useToast } from "@/store/toastStore";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

type RouteNode = {
  key: string;
  label: string;
  children?: Record<string, RouteNode>;
};

function collectPermissions(
  node: RouteNode,
  group: string,
): { key: string; label: string; group: string }[] {
  const items = [{ key: node.key, label: node.label, group }];
  if (!node.children) return items;
  return items.concat(
    Object.values(node.children).flatMap((child) =>
      collectPermissions(child, node.label),
    ),
  );
}

function RolePicker({
  value,
  options,
  onChange,
}: {
  value?: string;
  options: RoleSelectBoxDto[];
  onChange: (value?: string) => void;
}) {
  const anchorRef = useComboboxAnchor();
  const selected = options.find((item) => (item.id || item.value) === value);
  return (
    <Combobox
      value={value || ""}
      onValueChange={(next) => onChange(next || undefined)}
    >
      <div ref={anchorRef} className="w-full">
        <ComboboxTrigger
          className={cn(
            "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs",
            !value && "text-muted-foreground",
          )}
        >
          <ComboboxValue>
            {selected?.label || selected?.name || "Chọn vai trò"}
          </ComboboxValue>
        </ComboboxTrigger>
      </div>
      <ComboboxContent
        anchor={anchorRef}
        className="min-w-0 w-[--anchor-width]"
      >
        <ComboboxList>
          {options.map((item) => {
            const id = item.id || item.value;
            return (
              <ComboboxItem key={id} value={id}>
                {item.label || `${item.code} - ${item.name}`}
              </ComboboxItem>
            );
          })}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function parseKeys(raw?: string) {
  if (!raw) return [] as string[];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [] as string[];
}

export default function AssignPermissionPage() {
  const { data: roles } = useRoleSelectBox();
  const [roleId, setRoleId] = useState<string>();
  const { data: role, isLoading } = useRoleDetail(roleId);
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const permissions = useMemo(
    () =>
      Object.values(ROUTES.MAIN as Record<string, RouteNode>).flatMap((node) =>
        collectPermissions(node, node.label),
      ),
    [],
  );

  const groups = useMemo(() => {
    const map = new Map<
      string,
      { key: string; label: string; group: string }[]
    >();
    for (const item of permissions) {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [permissions]);

  const applyRole = (nextId?: string) => {
    setRoleId(nextId);
    setSelected([]);
  };

  const keysFromRole = parseKeys(role?.permissionKeys);
  const current = selected.length || !roleId ? selected : keysFromRole;
  const displayKeys =
    roleId && selected.length === 0 && role ? keysFromRole : current;

  const toggle = (key: string) => {
    const base =
      roleId && selected.length === 0 && role ? keysFromRole : selected;
    setSelected(
      base.includes(key) ? base.filter((item) => item !== key) : [...base, key],
    );
  };

  const handleSave = async () => {
    if (!roleId || !role) return;
    setSaving(true);
    try {
      const res = await rootApiService.patch<{ message?: string }>(
        API_ENDPOINTS.ROLE.UPDATE(roleId),
        {
          code: role.code,
          name: role.name,
          description: role.description,
          permissionKeys: JSON.stringify(displayKeys),
          apiAllowPaths: role.apiAllowPaths,
          apiDenyPaths: role.apiDenyPaths,
        },
      );
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.ROLE.ROOT] });
      showToast({
        type: "success",
        title: "Thành công",
        message: res?.message || "Đã lưu quyền cho vai trò",
        timeout: 3000,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Lỗi",
        message:
          error instanceof Error ? error.message : "Không lưu được quyền",
        timeout: 3000,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <BaseView>
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold">Gán quyền</h1>
            <p className="text-sm text-muted-foreground">
              Chọn vai trò rồi tick các màn hình được phép truy cập. Lưu thành
              JSON permission keys.
            </p>
          </div>
          <div className="flex items-end gap-3">
            <div className="w-72 space-y-1.5">
              <Label>Vai trò</Label>
              <RolePicker value={roleId} options={roles} onChange={applyRole} />
            </div>
            <Button
              disabled={!roleId || saving || isLoading}
              onClick={handleSave}
            >
              Lưu quyền
            </Button>
          </div>
        </div>

        {!roleId ? (
          <div className="flex min-h-80 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            Chọn vai trò để gán quyền
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {groups.map(([group, items]) => (
              <div key={group} className="rounded-xl border border-border p-4">
                <h2 className="mb-3 text-sm font-semibold">{group}</h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {items.map((item) => (
                    <label
                      key={`${group}-${item.key}`}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={displayKeys.includes(item.key)}
                        onCheckedChange={() => toggle(item.key)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BaseView>
  );
}
