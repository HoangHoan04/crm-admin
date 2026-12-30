import { PAY_METHOD } from "@/common/enums";
import {
  dmyhm,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PromotionBox,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { useToast } from "@/store/toastStore";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Lock,
  Minus,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  flushSales,
  isNetworkError,
  localQuote,
  posCache,
  posQueue,
} from "@/utils/posOffline";

const EP = API_ENDPOINTS;
const METHODS = ["cash", "card", "qr", "transfer"];
type Line = {
  productId: string;
  name: string;
  qty: number;
  discountAmount?: number;
};

/** Bán tại quầy: mở ca → bán → nộp/rút tiền → đóng ca đếm mù (QT-64..70). */
export default function PosSellPage() {
  const {
    data: cur,
    isLoading,
    refetch,
  } = useGet<{ data: any }>(EP.POS_SHIFT.CURRENT);
  // Mất mạng thì dùng ca đã mở được giữ trên máy.
  const shift = cur ? cur.data : posCache.get<any>("shift");
  useEffect(() => {
    if (cur) posCache.set("shift", cur.data ?? null);
  }, [cur]);
  const inv = [
    [EP.POS_SHIFT.CURRENT],
    [EP.POS_SALE.PAGINATION],
    [EP.POS_SHIFT.PAGINATION],
  ];
  const act = useAct(inv);
  if (isLoading && !shift) return <BaseView isLoading />;
  return (
    <BaseView>
      {shift ? (
        <Register shift={shift} act={act} onChange={refetch} />
      ) : (
        <OpenShift act={act} />
      )}
    </BaseView>
  );
}

function OpenShift({ act }: { act: ReturnType<typeof useAct> }) {
  const { data: profiles } = useGet<any[]>(EP.POS_PROFILE.SELECT_BOX);
  const [profileId, setProfileId] = useState("");
  const [cash, setCash] = useState("");
  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle className="text-base">Mở ca bán</CardTitle>
        <p className="text-sm text-muted-foreground">
          Chưa mở ca thì không bán được. Mỗi thu ngân và mỗi quầy chỉ có một ca
          đang mở.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Field label="Quầy" required>
          <NativeSelect
            value={profileId}
            onChange={setProfileId}
            options={(profiles ?? []).map((p: any) => ({
              label: p.label ?? p.name,
              value: p.value ?? p.id,
            }))}
          />
        </Field>
        <Field label="Tiền mặt đầu ca">
          <Input
            type="number"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
            placeholder="0"
          />
        </Field>
        <Button
          disabled={!profileId || act.isLoading}
          onClick={() =>
            act.mutate({
              method: "post",
              url: EP.POS_SHIFT.OPEN,
              body: {
                posProfileId: profileId,
                opening: [{ method: "cash", amount: Number(cash || 0) }],
              },
            })
          }
        >
          Mở ca
        </Button>
      </CardContent>
    </Card>
  );
}

function Register({
  shift,
  act,
  onChange,
}: {
  shift: any;
  act: ReturnType<typeof useAct>;
  onChange: () => void;
}) {
  const { data: liveProducts } = useGet<any[]>(EP.PRODUCT.SELECT_BOX);
  const { data: liveBook } = useGet<any>(`${EP.POS_SALE.ROOT}/price-book`);
  useEffect(() => {
    if (liveProducts) posCache.set("products", liveProducts);
  }, [liveProducts]);
  useEffect(() => {
    if (liveBook) posCache.set("book", liveBook.data);
  }, [liveBook]);
  const products = liveProducts ?? posCache.get<any[]>("products");
  const [pending, setPending] = useState(posQueue.list());
  const [redeem, setRedeem] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [kw, setKw] = useState("");
  const [cart, setCart] = useState<Line[]>([]);
  const [quote, setQuote] = useState<any>(null);
  const [pay, setPay] = useState<Record<string, string>>({ cash: "" });
  const [phone, setPhone] = useState("");
  const [last, setLast] = useState<any>(null);
  const [dlg, setDlg] = useState<null | "in" | "out" | "close" | "return">(
    null,
  );
  const sales = usePaged<any>(EP.POS_SALE.PAGINATION, {
    skip: 0,
    take: 8,
    where: { shiftId: shift.id },
  });
  const reset = () => {
    setCart([]);
    setPay({ cash: "" });
    setPhone("");
    setRedeem("");
    setCodes([]);
  };
  const sync = useCallback(async () => {
    if (!posQueue.list().length) return;
    const n = await flushSales();
    setPending(posQueue.list());
    if (n) onChange();
  }, [onChange]);
  useEffect(() => {
    void sync();
    const t = setInterval(() => void sync(), 30_000);
    const on = () => void sync();
    window.addEventListener("online", on);
    return () => {
      clearInterval(t);
      window.removeEventListener("online", on);
    };
  }, [sync]);
  const { showToast } = useToast();
  const [selling, setSelling] = useState(false);

  useEffect(() => {
    setQuote(null);
    if (!cart.length) return;
    const t = setTimeout(() => {
      rootApiService
        .post<any>(`${EP.POS_SALE.ROOT}/quote`, {
          lines: cart.map(({ productId, qty, discountAmount }) => ({
            productId,
            qty,
            discountAmount,
          })),
          customerPhone: phone || undefined,
          redeemPoints: Number(redeem) || undefined,
          usePromotions: true,
          couponCodes: codes,
        })
        .then((r) => setQuote(r.data))
        .catch((e) =>
          setQuote(
            isNetworkError(e)
              ? localQuote(cart, posCache.get<any[]>("book") ?? [])
              : { error: true, message: e?.message },
          ),
        );
    }, 250);
    return () => clearTimeout(t);
  }, [cart, phone, redeem, codes]);

  const add = (p: any) =>
    setCart((c) => {
      const i = c.findIndex((x) => x.productId === p.value);
      if (i >= 0)
        return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { productId: p.value, name: p.name ?? p.label, qty: 1 }];
    });
  const found = useMemo(
    () =>
      (products ?? [])
        .filter(
          (p: any) =>
            !kw ||
            `${p.code} ${p.name}`.toLowerCase().includes(kw.toLowerCase()),
        )
        .slice(0, 24),
    [products, kw],
  );
  const total = quote?.grandTotal ?? 0;
  const paid = METHODS.reduce((s, m) => s + Number(pay[m] || 0), 0);
  const change = paid - total;

  const submit = async () => {
    const ref = `${shift.code}-${crypto.randomUUID().slice(0, 13)}`;
    const body = {
      lines: cart.map(({ productId, qty, discountAmount }) => ({
        productId,
        qty,
        discountAmount,
      })),
      payments: METHODS.filter((m) => Number(pay[m] || 0) > 0).map((m) => ({
        method: m,
        amount: Number(pay[m]),
      })),
      customerPhone: phone || undefined,
      redeemPoints: Number(redeem) || undefined,
      // Mất mạng thì máy tính giá thường, máy chủ cũng phải tính như vậy.
      usePromotions: !quote?.offline,
      couponCodes: quote?.offline ? undefined : codes,
      clientRef: ref,
      soldAt: new Date().toISOString(),
    };
    const later = () => {
      posQueue.add({ ref, shiftId: shift.id, total, body });
      setPending(posQueue.list());
      setLast({ code: "chờ gửi", grandTotal: total, change });
      reset();
    };
    if (quote?.offline) return later();
    setSelling(true);
    try {
      const r = await rootApiService.post<any>(EP.POS_SALE.ROOT, body);
      setLast(r.data);
      reset();
      onChange();
      void sales.refetch();
    } catch (e) {
      // Mất mạng giữa chừng: xếp hàng gửi lại cùng mã, máy chủ đã nhận thì không tạo trùng.
      if (isNetworkError(e)) later();
      else
        showToast({
          type: "error",
          title: "Chưa bán được",
          message: (e as Error).message,
          timeout: 5000,
        });
    } finally {
      setSelling(false);
    }
  };

  return (
    <div className="grid gap-4 pb-6 xl:grid-cols-5">
      {pending.length > 0 && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b>{pending.length} hóa đơn chưa gửi lên máy chủ</b>
            <Button size="sm" variant="outline" onClick={() => void sync()}>
              Gửi lại ngay
            </Button>
          </div>
          {pending
            .filter((x) => x.error)
            .map((x) => (
              <div key={x.ref}>
                {money(x.total)}: {x.error}
              </div>
            ))}
        </div>
      )}
      <div className="flex flex-col gap-3 xl:col-span-3">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base">
              {shift.posProfile?.name} · ca {shift.code} · mở{" "}
              {dmyhm(shift.openedAt)} · {shift.saleCount} hóa đơn
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setDlg("in")}>
                <ArrowDownToLine className="size-3.5" /> Nộp tiền
              </Button>
              <Button size="sm" variant="outline" onClick={() => setDlg("out")}>
                <ArrowUpFromLine className="size-3.5" /> Rút tiền
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDlg("return")}
              >
                <Receipt className="size-3.5" /> Trả hàng
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={pending.length > 0}
                title={
                  pending.length
                    ? "Gửi hết hóa đơn chờ rồi mới đóng ca"
                    : undefined
                }
                onClick={() => setDlg("close")}
              >
                <Lock className="size-3.5" /> Đóng ca
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Input
              autoFocus
              placeholder="Tìm hoặc quét mã hàng"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && found[0] && (add(found[0]), setKw(""))
              }
            />
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
              {found.map((p: any) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => add(p)}
                  className="rounded-md border p-3 text-left text-sm hover:border-primary"
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.code} · {p.uomCode}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Hóa đơn gần đây</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            {sales.data.map((s: any) => (
              <div
                key={s.id}
                className="flex justify-between border-b py-1 last:border-0"
              >
                <span>
                  {s.code}{" "}
                  {s.saleType === "return" && (
                    <b className="text-amber-600">(trả)</b>
                  )}{" "}
                  {s.status === "cancelled" && (
                    <b className="text-red-600">(hủy)</b>
                  )}
                </span>
                <span>{money(s.grandTotal)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card className="xl:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Giỏ hàng</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {last && (
            <div className="rounded-md bg-emerald-50 p-2 text-sm text-emerald-800">
              Đã bán {last.code}: {money(last.grandTotal)}
              {last.change ? ` · thối ${money(last.change)}` : ""}
            </div>
          )}
          {cart.map((l, i) => {
            const q = quote?.lines?.[i];
            return (
              <div
                key={l.productId}
                className="flex items-center gap-2 text-sm"
              >
                <div className="flex-1">
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {q ? `${money(q.unitPrice)} + thuế ${q.vatRate}%` : "…"}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="outline"
                  className="size-7"
                  onClick={() =>
                    setCart((c) =>
                      c.map((x, j) =>
                        j === i ? { ...x, qty: Math.max(1, x.qty - 1) } : x,
                      ),
                    )
                  }
                >
                  <Minus className="size-3" />
                </Button>
                <Input
                  className="h-7 w-14 text-center"
                  value={l.qty}
                  onChange={(e) =>
                    setCart((c) =>
                      c.map((x, j) =>
                        j === i
                          ? { ...x, qty: Number(e.target.value) || 1 }
                          : x,
                      ),
                    )
                  }
                />
                <Button
                  size="icon"
                  variant="outline"
                  className="size-7"
                  onClick={() =>
                    setCart((c) =>
                      c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x)),
                    )
                  }
                >
                  <Plus className="size-3" />
                </Button>
                <span className="w-28 text-right">
                  {q ? money(q.lineTotal) : ""}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => setCart((c) => c.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            );
          })}
          {!cart.length && (
            <p className="text-sm text-muted-foreground">
              Chọn hàng ở bên trái.
            </p>
          )}
          {quote?.error && (
            <p className="text-sm text-red-600">
              {quote.message ?? "Có hàng chưa có giá trong bảng giá của quầy."}
            </p>
          )}
          {quote && !quote.error && (
            <div className="border-t pt-2 text-sm">
              <div className="flex justify-between">
                <span>Tiền hàng</span>
                <span>{money(quote.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Thuế</span>
                <span>{money(quote.vatAmount)}</span>
              </div>
              {quote.promotionAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Khuyến mại</span>
                  <span>−{money(quote.promotionAmount)}</span>
                </div>
              )}
              {quote.redeemValue > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Đổi {quote.redeemPoints} điểm</span>
                  <span>−{money(quote.redeemValue)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold">
                <span>Khách trả</span>
                <span>{money(total)}</span>
              </div>
            </div>
          )}
          {cart.length > 0 && !quote?.offline && (
            <PromotionBox
              info={quote}
              codes={codes}
              onCodes={setCodes}
              onAddGift={(g) =>
                setCart((c) => {
                  const i = c.findIndex((x) => x.productId === g.productId);
                  return i < 0
                    ? [
                        ...c,
                        {
                          productId: g.productId,
                          name: g.productName,
                          qty: g.qty,
                        },
                      ]
                    : c.map((x, j) =>
                        j === i ? { ...x, qty: x.qty + g.qty } : x,
                      );
                })
              }
            />
          )}
          <div className="grid grid-cols-2 gap-2">
            {METHODS.map((m) => (
              <Field key={m} label={PAY_METHOD[m].name}>
                <Input
                  type="number"
                  value={pay[m] ?? ""}
                  onChange={(e) => setPay({ ...pay, [m]: e.target.value })}
                />
              </Field>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {[
              total,
              Math.ceil(total / 50000) * 50000,
              Math.ceil(total / 100000) * 100000,
              Math.ceil(total / 500000) * 500000,
            ]
              .filter((v, i, a) => v > 0 && a.indexOf(v) === i)
              .map((v) => (
                <Button
                  key={v}
                  size="sm"
                  variant="outline"
                  onClick={() => setPay({ cash: String(v) })}
                >
                  {money(v)}
                </Button>
              ))}
          </div>
          <Field
            label="Số điện thoại tích điểm"
            hint="Khách có quyền không cho"
          >
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          {phone && !quote?.offline && (
            <Field label="Đổi điểm">
              <Input
                type="number"
                min={0}
                value={redeem}
                onChange={(e) => setRedeem(e.target.value)}
              />
            </Field>
          )}
          {quote?.offline && (
            <p className="rounded-md bg-amber-50 p-2 text-sm text-amber-800">
              Đang mất mạng. Vẫn bán được theo giá đã giữ trên máy, hóa đơn tự
              gửi khi có mạng lại. Tạm thời không đổi điểm được.
            </p>
          )}
          <div
            className={`text-sm ${change < 0 ? "text-red-600" : "text-emerald-700"}`}
          >
            {total
              ? change < 0
                ? `Còn thiếu ${money(-change)}`
                : `Tiền thối ${money(change)}`
              : ""}
          </div>
          <Button
            size="lg"
            disabled={
              !quote ||
              quote.error ||
              quote.rejectedCodes?.length > 0 ||
              change < 0 ||
              selling
            }
            onClick={() => void submit()}
          >
            Thu tiền {total ? money(total) : ""}
          </Button>
        </CardContent>
      </Card>
      <CashDialog
        dir={dlg === "in" || dlg === "out" ? dlg : null}
        onClose={() => setDlg(null)}
        act={act}
      />
      <CloseDialog
        open={dlg === "close"}
        onClose={() => setDlg(null)}
        onDone={onChange}
      />
      <ReturnDialog open={dlg === "return"} onClose={() => setDlg(null)} />
    </div>
  );
}

function CashDialog({
  dir,
  onClose,
  act,
}: {
  dir: "in" | "out" | null;
  onClose: () => void;
  act: ReturnType<typeof useAct>;
}) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  return (
    <FormDialog
      open={!!dir}
      onOpenChange={(o) => !o && onClose()}
      title={dir === "in" ? "Nộp tiền vào két" : "Rút tiền khỏi két"}
      disabled={!Number(amount) || !reason.trim()}
      onSubmit={() =>
        act
          .mutate({
            method: "post",
            url: EP.POS_SHIFT.CASH_MOVE,
            body: { direction: dir, amount: Number(amount), reason },
          })
          .then(() => {
            setAmount("");
            setReason("");
          })
      }
    >
      <Field label="Số tiền" required>
        <Input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <Field label="Lý do" required>
        <Input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="VD: nộp két giữa ca, đổi tiền lẻ"
        />
      </Field>
    </FormDialog>
  );
}

/** Đóng ca: nhập số đếm trước, chỉ thấy số hệ thống sau khi gửi (QT-66). */
function CloseDialog({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [counted, setCounted] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState("");
  const submit = async () => {
    setErr("");
    try {
      const r: any = await rootApiService.post(EP.POS_SHIFT.CLOSE, {
        counted: METHODS.map((m) => ({
          method: m,
          amount: Number(counted[m] || 0),
        })),
        varianceReason: reason || undefined,
      });
      setResult(r.data);
    } catch (e: any) {
      setErr(e?.message ?? "Không đóng được ca");
      throw e;
    }
  };
  return (
    <FormDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          if (result) onDone();
          setResult(null);
          setCounted({});
          setReason("");
          setErr("");
          onClose();
        }
      }}
      title={result ? "Kết quả đóng ca" : "Đóng ca: nhập số tiền thực đếm"}
      description={
        result
          ? "Ca đã đóng, chờ quản lý duyệt."
          : "Đếm két và nhập số thực có. Số hệ thống tính chỉ hiện sau khi gửi."
      }
      submitText="Đóng ca"
      onSubmit={
        result
          ? undefined
          : () => submit().then(() => new Promise<void>((_, rej) => rej()))
      }
    >
      {result ? (
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th>Hình thức</th>
              <th className="text-right">Hệ thống</th>
              <th className="text-right">Thực đếm</th>
              <th className="text-right">Chênh lệch</th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r: any) => (
              <tr key={r.method} className="border-t">
                <td className="py-1">{PAY_METHOD[r.method].name}</td>
                <td className="text-right">{money(r.expected)}</td>
                <td className="text-right">{money(r.counted)}</td>
                <td
                  className={`text-right font-semibold ${r.difference < 0 ? "text-red-600" : r.difference > 0 ? "text-amber-600" : ""}`}
                >
                  {money(r.difference)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {METHODS.map((m) => (
              <Field key={m} label={PAY_METHOD[m].name}>
                <Input
                  type="number"
                  value={counted[m] ?? ""}
                  onChange={(e) =>
                    setCounted({ ...counted, [m]: e.target.value })
                  }
                />
              </Field>
            ))}
          </div>
          {err && (
            <div className="rounded-md bg-red-50 p-2 text-sm text-red-700">
              {err}
            </div>
          )}
          <Field
            label="Lý do chênh lệch"
            hint="Bắt buộc khi chênh lệch tiền mặt vượt mức cho phép của quầy"
          >
            <Input value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
        </>
      )}
    </FormDialog>
  );
}

/** Trả hàng theo hóa đơn gốc; tiền hoàn theo đúng hình thức khách đã trả (QT-69). */
function ReturnDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [code, setCode] = useState("");
  const [sale, setSale] = useState<any>(null);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");
  const [done, setDone] = useState<any>(null);
  const find = async () => {
    const r: any = await rootApiService.post(EP.POS_SALE.PAGINATION, {
      skip: 0,
      take: 1,
      where: { keyword: code.trim(), saleType: "sale" },
    });
    const s = r.data?.[0];
    if (!s) return setSale({ notFound: true });
    const d: any = await rootApiService.get(EP.POS_SALE.DETAIL(s.id));
    setSale(d.data);
    setQty({});
  };
  const act = useAct([[EP.POS_SALE.PAGINATION], [EP.POS_SHIFT.CURRENT]], (r) =>
    setDone(r?.data),
  );
  const lines = Object.entries(qty)
    .filter(([, v]) => Number(v) > 0)
    .map(([lineId, v]) => ({ lineId, qty: Number(v) }));
  return (
    <FormDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setCode("");
          setSale(null);
          setReason("");
          setDone(null);
          onClose();
        }
      }}
      title="Trả hàng theo hóa đơn"
      wide
      submitText="Trả hàng"
      disabled={!sale?.id || !lines.length || !reason.trim()}
      onSubmit={
        sale?.id && !done
          ? () =>
              act
                .mutate({
                  method: "post",
                  url: EP.POS_SALE.RETURN(sale.id),
                  body: { lines, reason },
                })
                .then(() => new Promise<void>((_, rej) => rej()))
          : undefined
      }
    >
      {done ? (
        <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
          Đã lập phiếu trả {done.code}: hoàn {money(done.total)} —{" "}
          {done.refunds
            .map((r: any) => `${PAY_METHOD[r.method].name} ${money(r.amount)}`)
            .join(", ")}
          .
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <Input
              placeholder="Mã hóa đơn gốc, VD BL2612-00002"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && find()}
            />
            <Button variant="outline" onClick={find}>
              Tìm
            </Button>
          </div>
          {sale?.notFound && (
            <p className="text-sm text-red-600">Không tìm thấy hóa đơn.</p>
          )}
          {sale?.id && (
            <>
              <div className="text-sm text-muted-foreground">
                {sale.code} · {dmyhm(sale.soldAt)} · {money(sale.grandTotal)} ·{" "}
                {sale.payments
                  .map(
                    (p: any) =>
                      `${PAY_METHOD[p.method].name} ${money(p.amount)}`,
                  )
                  .join(", ")}
              </div>
              {sale.lines.map((l: any) => (
                <div key={l.id} className="flex items-center gap-2 text-sm">
                  <span className="flex-1">
                    {l.description} — mua {Number(l.qty)}, đã trả{" "}
                    {Number(l.returnedQty)}
                  </span>
                  <Input
                    className="h-8 w-20"
                    type="number"
                    placeholder="0"
                    value={qty[l.id] ?? ""}
                    onChange={(e) => setQty({ ...qty, [l.id]: e.target.value })}
                  />
                </div>
              ))}
              <Field label="Lý do" required>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Field>
            </>
          )}
        </>
      )}
    </FormDialog>
  );
}
