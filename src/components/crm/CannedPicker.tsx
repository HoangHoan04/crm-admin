import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAct, useGet } from "@/hooks/_api";
import { BookOpen, Link2 } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { API } from "./Pickers";

const EP = `${API}/canned-answers`;

/** Chèn câu trả lời mẫu từ kho kiến thức vào ô soạn tin. */
export function CannedPicker({
  onPick,
  disabled,
  max,
}: {
  onPick: (text: string) => void;
  disabled?: boolean;
  /** Số ký tự ô soạn tin nhận được; bài dài hơn thì chỉ chèn được đường dẫn. */
  max?: number;
}) {
  const [open, setOpen] = useState(false);
  const [kw, setKw] = useState("");
  const late = useDeferredValue(kw.trim());
  const q = useGet<any>(`${EP}?keyword=${encodeURIComponent(late)}`, open);
  const used = useAct([], undefined, true);
  const rows: any[] = q.data?.data ?? [];
  const pick = (r: any, text: string) => {
    onPick(text);
    setOpen(false);
    void used
      .mutate({ method: "put", url: `${EP}/${r.id}/used` })
      .catch(() => undefined);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost" disabled={disabled}>
          <BookOpen className="size-3.5" /> Câu mẫu
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-96 max-w-[90vw] p-2">
        <Input
          autoFocus
          value={kw}
          aria-label="Tìm câu mẫu"
          placeholder="Tìm trong kho kiến thức"
          onChange={(e) => setKw(e.target.value)}
        />
        <div className="mt-2 flex max-h-72 flex-col overflow-y-auto">
          {rows.map((r) => {
            const long = max !== undefined && r.text.length > max;
            return (
              <div key={r.id} className="flex items-start gap-1 border-b py-1">
                <button
                  type="button"
                  disabled={long}
                  className="min-w-0 flex-1 rounded p-1.5 text-left hover:bg-muted disabled:opacity-60"
                  onClick={() => pick(r, r.text)}
                >
                  <div className="truncate text-sm font-medium">{r.title}</div>
                  <div className="line-clamp-2 text-xs text-muted-foreground">
                    {long ? "Bài dài, chỉ gửi được đường dẫn" : r.text}
                  </div>
                </button>
                {r.url && (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    title="Chèn đường dẫn tới bài"
                    aria-label={`Chèn đường dẫn tới bài ${r.title}`}
                    onClick={() => pick(r, `${r.title}: ${r.url}`)}
                  >
                    <Link2 className="size-3.5" />
                  </Button>
                )}
              </div>
            );
          })}
          {!rows.length && (
            <p className="p-2 text-sm text-muted-foreground">
              {q.isLoading ? "Đang tìm…" : "Không có bài nào khớp"}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
