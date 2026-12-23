import { DAYS_OF_WEEK } from "@/common/enums";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, X } from "lucide-react";
import React, { useMemo, useState } from "react";

export interface WeekdayMultiSelectProps {
  selectedDays?: number[];
  onChange?: (days: number[]) => void;
  availableDays?: Set<number> | number[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  allowClear?: boolean;
}

export function WeekdayMultiSelect({
  selectedDays = [],
  onChange,
  availableDays,
  placeholder = "Chọn các thứ trong tuần...",
  disabled = false,
  className,
  allowClear = true,
}: WeekdayMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const availableSet = useMemo(() => {
    if (!availableDays) {
      return new Set<number>([0, 1, 2, 3, 4, 5, 6]);
    }
    if (availableDays instanceof Set) {
      return availableDays;
    }
    return new Set<number>(availableDays);
  }, [availableDays]);

  const toggleDay = (day: number) => {
    if (disabled || !availableSet.has(day)) return;
    if (selectedDays.includes(day)) {
      onChange?.(selectedDays.filter((d) => d !== day));
    } else {
      onChange?.([...selectedDays, day]);
    }
  };

  const removeDay = (day: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    onChange?.(selectedDays.filter((d) => d !== day));
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    onChange?.([]);
  };

  const selectedList = useMemo(() => {
    return DAYS_OF_WEEK.filter((d) => selectedDays.includes(d.value));
  }, [selectedDays]);

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <div
          role="combobox"
          aria-expanded={open}
          tabIndex={disabled ? -1 : 0}
          className={cn(
            "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 cursor-pointer select-none",
            disabled && "cursor-not-allowed opacity-50 pointer-events-none",
            className,
          )}
        >
          {selectedList.length === 0 ? (
            <span className="text-muted-foreground text-sm">{placeholder}</span>
          ) : (
            <div className="flex flex-wrap items-center gap-1">
              {selectedList.map((item) => (
                <span
                  key={item.value}
                  className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground border border-secondary"
                >
                  <span>{item.fullName}</span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={(e) => removeDay(item.value, e)}
                      className="hover:text-destructive hover:bg-black/5 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}

          <div className="ml-auto flex items-center gap-1 shrink-0 pl-1">
            {allowClear && selectedList.length > 0 && !disabled && (
              <button
                type="button"
                onClick={clearAll}
                className="text-muted-foreground hover:text-foreground p-0.5 rounded-full hover:bg-muted"
                title="Xóa tất cả"
              >
                <X className="size-3.5" />
              </button>
            )}
            <ChevronDown className="size-4 text-muted-foreground" />
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="w-64 p-2"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="space-y-1">
          {DAYS_OF_WEEK.map((item) => {
            const isSelected = selectedDays.includes(item.value);
            const isAvailable = availableSet.has(item.value);

            return (
              <div
                key={item.value}
                onClick={() => toggleDay(item.value)}
                className={cn(
                  "flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-medium transition-colors select-none",
                  !isAvailable
                    ? "cursor-not-allowed opacity-40 text-muted-foreground"
                    : "cursor-pointer hover:bg-muted",
                  isSelected &&
                    isAvailable &&
                    "bg-muted/60 font-semibold text-primary",
                )}
              >
                <span className={cn(!isAvailable && "line-through")}>
                  {item.fullName} {!isAvailable && "(ngoài khoảng ngày)"}
                </span>
                {isSelected && isAvailable && (
                  <Check className="size-4 text-primary" />
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default WeekdayMultiSelect;
