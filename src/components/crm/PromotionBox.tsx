import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { money } from "./money";

export interface PromotionInfo {
  promotions?: {
    promotionId: string;
    name: string;
    amount: number | string;
    couponCode?: string | null;
  }[];
  promotionHints?: {
    name: string;
    productId: string;
    productName: string;
    qty: number;
  }[];
  rejectedCodes?: { code: string; reason: string }[];
}

/** Nhập mã giảm giá, xem chương trình đã áp và hàng tặng còn thiếu. */
export function PromotionBox({
  info,
  codes,
  onCodes,
  onAddGift,
}: {
  info?: PromotionInfo | null;
  codes: string[];
  onCodes: (v: string[]) => void;
  onAddGift?: (g: {
    productId: string;
    productName: string;
    qty: number;
  }) => void;
}) {
  const [text, setText] = useState("");
  const add = () => {
    const c = text.trim().toUpperCase().replace(/\s+/g, "");
    if (c && !codes.includes(c)) onCodes([...codes, c]);
    setText("");
  };
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex gap-2">
        <Input
          placeholder="Mã giảm giá"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add();
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!text.trim()}
          onClick={add}
        >
          Áp mã
        </Button>
      </div>
      {codes.map((c) => {
        const bad = info?.rejectedCodes?.find((r) => r.code === c);
        return (
          <div
            key={c}
            className={`flex items-center justify-between ${bad ? "text-red-600" : ""}`}
          >
            <span>
              <b>{c}</b>
              {bad ? `: ${bad.reason}` : ""}
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onCodes(codes.filter((x) => x !== c))}
            >
              Bỏ mã
            </Button>
          </div>
        );
      })}
      {info?.promotions?.map((p) => (
        <div
          key={p.promotionId}
          className="flex justify-between text-emerald-700"
        >
          <span>
            {p.name}
            {p.couponCode ? ` (${p.couponCode})` : ""}
          </span>
          <span>−{money(p.amount)}</span>
        </div>
      ))}
      {info?.promotionHints?.map((h) => (
        <div
          key={`${h.name}-${h.productId}`}
          className="flex items-center justify-between gap-2 rounded-md bg-amber-50 px-2 py-1 text-amber-900"
        >
          <span>
            {h.name}: thêm {h.qty} {h.productName} để được khuyến mại
          </span>
          {onAddGift && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onAddGift(h)}
            >
              Thêm vào
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
