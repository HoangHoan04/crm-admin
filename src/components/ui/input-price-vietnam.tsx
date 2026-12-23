import { formatVND } from "@/common/helpers";
import { cn } from "@/lib/utils";
import React, { useCallback, useEffect, useState } from "react";

export interface InputPriceVietnamProps extends Omit<
  React.ComponentProps<"input">,
  "onChange" | "value"
> {
  value?: number | string | null;
  onChange?: (value: number | undefined) => void;
  suffix?: string;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  className?: string;
}

export function InputPriceVietnam({
  value,
  onChange,
  suffix = "VNĐ",
  placeholder = "0",
  disabled = false,
  min = 0,
  max,
  className,
  ...props
}: InputPriceVietnamProps) {
  const [displayValue, setDisplayValue] = useState<string>(() =>
    formatVND(value),
  );

  useEffect(() => {
    setDisplayValue(formatVND(value));
  }, [value]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const digitsOnly = raw.replace(/\D/g, "");

      if (!digitsOnly) {
        setDisplayValue("");
        onChange?.(undefined);
        return;
      }

      let numericValue = parseInt(digitsOnly, 10);
      if (min !== undefined && numericValue < min) {
        numericValue = min;
      }
      if (max !== undefined && numericValue > max) {
        numericValue = max;
      }

      setDisplayValue(formatVND(numericValue));
      onChange?.(numericValue);
    },
    [min, max, onChange],
  );

  return (
    <div className="relative flex items-center w-full">
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "flex h-8 w-full rounded-md border border-input bg-transparent px-2.5 pr-12 text-xs font-mono font-semibold shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 text-right",
          className,
        )}
        {...props}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-2.5 text-[11px] font-semibold text-muted-foreground select-none">
          {suffix}
        </span>
      )}
    </div>
  );
}

export default InputPriceVietnam;
