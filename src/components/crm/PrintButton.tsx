import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGet } from "@/hooks/_api";
import { authService } from "@/services";
import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { useRef, useState } from "react";
import { API } from "./Pickers";

function Preview({ url, onClose }: { url: string; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const { data, isLoading } = useGet<{
    data: { html: string; paper?: string; landscape?: boolean };
  }>(url);
  const doc = data?.data;
  const css = doc
    ? `<style>@page{size:${doc.paper === "A5" ? "A5" : "A4"}${doc.landscape ? " landscape" : ""};margin:12mm}</style>`
    : "";
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Bản in</DialogTitle>
        </DialogHeader>
        {doc ? (
          // Không cho chạy mã trong mẫu; allow-same-origin chỉ để trang này gọi được lệnh in.
          <iframe
            ref={frame}
            title="Bản in"
            sandbox="allow-same-origin allow-modals"
            srcDoc={css + doc.html}
            className="h-[65vh] w-full rounded-md border bg-white"
          />
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {isLoading
              ? "Đang dựng bản in…"
              : "Chưa dựng được bản in, vui lòng thử lại."}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Button
            disabled={!doc}
            onClick={() => frame.current?.contentWindow?.print()}
          >
            In hoặc lưu PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Nối Core thì in theo mẫu khai ở Core; chưa nối thì in trang đang xem. */
export function PrintButton({
  path,
  id,
}: {
  path: "quotations" | "sales-orders";
  id: string;
}) {
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: ["core-login-config"],
    queryFn: authService.coreConfig,
    staleTime: Infinity,
    retry: false,
  });
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => (data?.enabled ? setOpen(true) : window.print())}
      >
        <Printer className="size-3.5" /> In
      </Button>
      {open && (
        <Preview
          url={`${API}/${path}/${id}/print`}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
