import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { Check, Clock, X } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

export interface TimePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  format?: "HH:mm" | "HH:mm:ss";
  minuteStep?: number;
  allowedMinutes?: string[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const DEFAULT_MINUTES = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0"),
);

export function TimePicker({
  value = "",
  onChange,
  disabled = false,
  placeholder = "00:00",
  className,
  format = "HH:mm",
  minuteStep,
  allowedMinutes,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);

  const minuteOptions = useMemo(() => {
    if (allowedMinutes && allowedMinutes.length > 0) {
      return allowedMinutes.map((m) => String(m).padStart(2, "0"));
    }
    if (minuteStep && minuteStep > 0 && minuteStep <= 60) {
      const list: string[] = [];
      for (let m = 0; m < 60; m += minuteStep) {
        list.push(String(m).padStart(2, "0"));
      }
      return list;
    }
    return DEFAULT_MINUTES;
  }, [allowedMinutes, minuteStep]);

  const { currentHour, currentMinute } = useMemo(() => {
    if (!value || typeof value !== "string") {
      return { currentHour: "", currentMinute: "" };
    }
    const parts = value.split(":");
    const h = parts[0]?.padStart(2, "0") || "";
    const m = parts[1]?.padStart(2, "0") || "";
    return { currentHour: h, currentMinute: m };
  }, [value]);

  const [selectedHour, setSelectedHour] = useState<string>(currentHour || "06");
  const [selectedMinute, setSelectedMinute] = useState<string>(
    currentMinute || minuteOptions[0] || "00",
  );

  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentHour) setSelectedHour(currentHour);
    if (currentMinute) setSelectedMinute(currentMinute);
  }, [currentHour, currentMinute]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        const hourEl = hourListRef.current?.querySelector(
          `[data-hour="${selectedHour}"]`,
        );
        const minuteEl = minuteListRef.current?.querySelector(
          `[data-minute="${selectedMinute}"]`,
        );
        hourEl?.scrollIntoView({ block: "center", behavior: "smooth" });
        minuteEl?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 50);
    }
  }, [open, selectedHour, selectedMinute]);

  const handleApplyTime = (h: string, m: string) => {
    setSelectedHour(h);
    setSelectedMinute(m);
    const result = format === "HH:mm:ss" ? `${h}:${m}:00` : `${h}:${m}`;
    onChange?.(result);
  };

  const handleSelectHour = (h: string) => {
    handleApplyTime(h, selectedMinute || "00");
  };

  const handleSelectMinute = (m: string) => {
    handleApplyTime(selectedHour || "00", m);
  };

  const handleSetNow = () => {
    const now = dayjs();
    const h = now.format("HH");
    const m = now.format("mm");
    handleApplyTime(h, m);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.("");
  };

  const displayValue = useMemo(() => {
    if (!value) return "";
    return value.slice(0, 5);
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-8 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-xs shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 text-left font-mono",
            !displayValue && "text-muted-foreground font-sans",
            className,
          )}
        >
          <div className="flex items-center gap-1.5 truncate">
            <Clock className="size-3.5 text-muted-foreground shrink-0" />
            <span className="font-medium truncate">
              {displayValue || placeholder}
            </span>
          </div>

          {displayValue && !disabled && (
            <span
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground p-0.5 rounded-full hover:bg-muted shrink-0"
            >
              <X className="size-3" />
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="w-56 p-3 bg-popover text-popover-foreground shadow-lg rounded-xl border border-border"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-muted-foreground pb-1 border-b border-border/40">
              Giờ
            </div>
            <div
              ref={hourListRef}
              className="h-48 overflow-y-auto space-y-1 scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none]"
            >
              {HOURS.map((h) => {
                const isSelected = selectedHour === h;
                return (
                  <button
                    key={h}
                    data-hour={h}
                    type="button"
                    onClick={() => handleSelectHour(h)}
                    className={cn(
                      "w-full py-1 rounded text-xs font-mono font-medium transition-colors flex items-center justify-center gap-1",
                      isSelected
                        ? "bg-primary text-primary-foreground font-bold shadow-xs"
                        : "hover:bg-muted text-foreground",
                    )}
                  >
                    <span>{h}</span>
                    {isSelected && <Check className="size-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-muted-foreground pb-1 border-b border-border/40">
              Phút
            </div>
            <div
              ref={minuteListRef}
              className="h-48 overflow-y-auto space-y-1 scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none]"
            >
              {minuteOptions.map((m) => {
                const isSelected = selectedMinute === m;
                return (
                  <button
                    key={m}
                    data-minute={m}
                    type="button"
                    onClick={() => handleSelectMinute(m)}
                    className={cn(
                      "w-full py-1 rounded text-xs font-mono font-medium transition-colors flex items-center justify-center gap-1",
                      isSelected
                        ? "bg-primary text-primary-foreground font-bold shadow-xs"
                        : "hover:bg-muted text-foreground",
                    )}
                  >
                    <span>{m}</span>
                    {isSelected && <Check className="size-3" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleSetNow}
            className="text-[11px] text-muted-foreground hover:text-foreground h-6 px-2"
          >
            Hiện tại
          </Button>

          <Button
            type="button"
            size="xs"
            onClick={() => setOpen(false)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-6 px-3 text-xs font-medium"
          >
            Xong
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TimePicker;
