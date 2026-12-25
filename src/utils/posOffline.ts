import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";

/**
 * Bán khi mất mạng (QT-70): giữ sẵn hàng, giá, ca trên máy; hóa đơn chờ nằm trong localStorage
 * và gửi lại khi có mạng. Máy chủ nhận theo clientRef nên gửi lại không tạo trùng.
 */
export interface PendingSale {
  ref: string;
  shiftId: string;
  total: number;
  body: Record<string, unknown>;
  error?: string;
}
const QUEUE = "pos_pending_sales";
const CACHE = "pos_cache";

const read = <T>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "") as T;
  } catch {
    return d;
  }
};

export const posCache = {
  get: <T>(k: string): T | undefined =>
    read<Record<string, any>>(CACHE, {})[k] as T | undefined,
  set: (k: string, v: unknown) =>
    localStorage.setItem(
      CACHE,
      JSON.stringify({ ...read<Record<string, any>>(CACHE, {}), [k]: v }),
    ),
};

export const posQueue = {
  list: () => read<PendingSale[]>(QUEUE, []),
  add: (s: PendingSale) =>
    localStorage.setItem(QUEUE, JSON.stringify([...posQueue.list(), s])),
  remove: (ref: string) =>
    localStorage.setItem(
      QUEUE,
      JSON.stringify(posQueue.list().filter((x) => x.ref !== ref)),
    ),
  fail: (ref: string, error: string) =>
    localStorage.setItem(
      QUEUE,
      JSON.stringify(
        posQueue.list().map((x) => (x.ref === ref ? { ...x, error } : x)),
      ),
    ),
};

/** Lỗi do mạng (chưa tới máy chủ hoặc quá thời gian chờ), khác lỗi máy chủ từ chối. */
export const isNetworkError = (e: unknown) =>
  !navigator.onLine ||
  e instanceof TypeError ||
  (e as Error)?.message === "Request timed out";

let running: Promise<number> | null = null;
/** Gửi hết hóa đơn chờ theo thứ tự bán; trả số hóa đơn đã gửi. */
export const flushSales = () => {
  running ??= (async () => {
    let sent = 0;
    for (const s of posQueue.list()) {
      try {
        await rootApiService.post(API_ENDPOINTS.POS_SALE.ROOT, s.body);
        posQueue.remove(s.ref);
        sent++;
      } catch (e) {
        if (isNetworkError(e)) break;
        posQueue.fail(s.ref, (e as Error).message);
      }
    }
    return sent;
  })().finally(() => {
    running = null;
  });
  return running;
};

const r2 = (n: number) => Math.round(n * 100) / 100;
/** Tính tiền tại máy theo giá đã giữ sẵn; cùng công thức với máy chủ. */
export function localQuote(
  cart: { productId: string; qty: number; discountAmount?: number }[],
  book: { productId: string; unitPrice: number; vatRate: number }[],
) {
  const by = new Map(book.map((b) => [b.productId, b]));
  if (cart.some((l) => !by.has(l.productId))) return { error: true as const };
  const lines = cart.map((l) => {
    const p = by.get(l.productId)!;
    const gross = r2(l.qty * Number(p.unitPrice));
    const net = r2(gross - (l.discountAmount ?? 0));
    const vatAmount = r2((net * Number(p.vatRate)) / 100);
    return {
      productId: l.productId,
      qty: l.qty,
      unitPrice: Number(p.unitPrice),
      vatRate: Number(p.vatRate),
      gross,
      vatAmount,
      lineTotal: r2(net + vatAmount),
    };
  });
  const sum = (k: "gross" | "vatAmount" | "lineTotal") =>
    r2(lines.reduce((s, l) => s + l[k], 0));
  return {
    offline: true,
    lines,
    subtotal: sum("gross"),
    vatAmount: sum("vatAmount"),
    grandTotal: sum("lineTotal"),
  };
}
