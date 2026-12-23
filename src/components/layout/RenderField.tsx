import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { InputPriceVietnam } from "@/components/ui/input-price-vietnam";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TimePicker } from "@/components/ui/time-picker";
import { cn } from "@/lib/utils";
import { useToast } from "@/store/toastStore";
import dayjs from "dayjs";
import { CalendarIcon, Check, ChevronDownIcon, X } from "lucide-react";
import { useTheme } from "next-themes";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PhoneInputModule from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import FileUploadCustom from "./FileUpload";
import type { FormField } from "./FormCustom";

const PhoneInput =
  (PhoneInputModule as unknown as { default?: typeof PhoneInputModule })
    .default ?? PhoneInputModule;

const isDeepEqual = (a: any, b: any) => {
  if (a === b) return true;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
};

const RequiredLabel = memo(
  ({ label, required }: { label: string; required?: boolean }) => (
    <label className="mb-2 block text-sm font-medium">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  ),
);

const CustomCalendar = memo(
  ({
    field,
    value,
    onChange,
    commonProps,
  }: {
    field: FormField;
    value: any;
    onChange: (key: string, value: any) => void;
    commonProps: { style: React.CSSProperties; disabled?: boolean };
  }) => {
    const { showToast } = useToast();
    const lastToastRef = useRef<string>("");
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState(
      value != null
        ? dayjs(value as string | number | Date).format("DD/MM/YYYY")
        : "",
    );

    const handleRealtimeInput = (e: React.FormEvent<HTMLInputElement>) => {
      const target = e.target as HTMLInputElement;
      const inputType = (e.nativeEvent as InputEvent)?.inputType;
      if (inputType?.includes("delete") || inputType?.includes("remove")) {
        return;
      }

      const val = target.value;
      const digits = val.replace(/\D/g, "");

      let formatted = "";

      if (digits.length >= 2) {
        const dayStr = digits.substring(0, 2);
        const dayNum = parseInt(dayStr, 10);

        if (dayNum > 31 || dayNum === 0) {
          if (lastToastRef.current !== "day") {
            showToast({
              type: "error",
              title: "Ngày không hợp lệ",
              message: "Ngày phải nằm trong khoảng từ 01 đến 31",
            });
            lastToastRef.current = "day";
            setTimeout(() => (lastToastRef.current = ""), 2000);
          }
          formatted = digits.substring(0, 1);
          target.value = formatted;
          return;
        }

        formatted += dayStr;
        if (digits.length > 2) {
          formatted += "/";
        }
      } else {
        formatted = digits;
      }

      if (digits.length >= 4) {
        const monthStr = digits.substring(2, 4);
        const monthNum = parseInt(monthStr, 10);

        if (monthNum > 12 || monthNum === 0) {
          if (lastToastRef.current !== "month") {
            showToast({
              type: "error",
              title: "Tháng không hợp lệ",
              message: "Tháng phải nằm trong khoảng từ 01 đến 12",
            });
            lastToastRef.current = "month";
            setTimeout(() => (lastToastRef.current = ""), 2000);
          }
          formatted = formatted.substring(0, 3) + digits.substring(2, 3);
          target.value = formatted;
          return;
        }

        formatted += monthStr;
        if (digits.length > 4) {
          formatted += "/";
        }
      } else if (digits.length > 2) {
        formatted += digits.substring(2);
      }

      if (digits.length >= 5) {
        const yearStr = digits.substring(4, 8);
        formatted += yearStr;

        if (yearStr.length === 4) {
          const yearNum = parseInt(yearStr, 10);
          const currentYear = new Date().getFullYear();

          if (yearNum > currentYear || yearNum < 1900) {
            if (lastToastRef.current !== "year") {
              showToast({
                type: "error",
                title: "Năm không hợp lệ",
                message: `Năm không được lớn hơn năm hiện tại (${currentYear})`,
              });
              lastToastRef.current = "year";
              setTimeout(() => (lastToastRef.current = ""), 2000);
            }
            formatted = formatted.substring(0, 6) + yearStr.substring(0, 3);
            target.value = formatted;
            return;
          }

          const dayStr = digits.substring(0, 2);
          const monthStr = digits.substring(2, 4);
          const parsedObj = dayjs(`${yearStr}-${monthStr}-${dayStr}`);
          if (parsedObj.isValid()) {
            onChange(field.name, parsedObj.toDate());
            setInputValue(`${dayStr}/${monthStr}/${yearStr}`);
          }
        }
      }

      target.value = formatted;
    };

    const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const rawValue = e.target?.value;
      if (!rawValue) return;

      const digits = rawValue.replace(/\D/g, "");

      if (digits.length === 8) {
        const d = digits.substring(0, 2);
        const m = digits.substring(2, 4);
        const y = digits.substring(4, 8);

        const parsed = dayjs(`${y}-${m}-${d}`);
        if (parsed.isValid()) {
          onChange(field.name, parsed.toDate());
          setInputValue(`${d}/${m}/${y}`);
        }
      }
    };

    const handleSelect = (date: Date | undefined) => {
      if (date) {
        onChange(field.name, date);
        setInputValue(dayjs(date).format("DD/MM/YYYY"));
        setOpen(false);
      }
    };

    const date =
      value != null
        ? dayjs(value as string | number | Date).toDate()
        : undefined;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={commonProps.disabled}
            className={cn(
              "w-full justify-start text-left font-normal h-9 px-2.5",
              !inputValue && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 size-4" />
            {inputValue || field.placeholder || "DD/MM/YYYY"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-2 border-b border-border">
            <Input
              value={inputValue}
              onChange={handleRealtimeInput}
              onBlur={handleInputBlur}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") {
                  const syntheticEvent = {
                    target: e.currentTarget,
                  } as React.FocusEvent<HTMLInputElement>;
                  handleInputBlur(syntheticEvent);
                }
              }}
              placeholder="DD/MM/YYYY"
              className="h-8 text-sm"
            />
          </div>
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            disabled={
              field.disabledDate
                ? (d: Date) => field.disabledDate!(dayjs(d))
                : undefined
            }
          />
        </PopoverContent>
      </Popover>
    );
  },
);

const CustomDateRangePicker = memo(
  ({
    field,
    value,
    onChange,
    commonProps,
  }: {
    field: FormField;
    value: any;
    onChange: (fieldName: string, value: any) => void;
    commonProps: any;
  }) => {
    const [open, setOpen] = useState(false);

    const from = Array.isArray(value)
      ? value[0]
        ? dayjs(value[0]).toDate()
        : undefined
      : value?.from
        ? dayjs(value.from).toDate()
        : undefined;
    const to = Array.isArray(value)
      ? value[1]
        ? dayjs(value[1]).toDate()
        : undefined
      : value?.to
        ? dayjs(value.to).toDate()
        : undefined;

    const displayText =
      from && to
        ? `${dayjs(from).format("DD/MM/YYYY")} - ${dayjs(to).format("DD/MM/YYYY")}`
        : from
          ? `${dayjs(from).format("DD/MM/YYYY")} - ...`
          : "";

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={commonProps.disabled}
            className={cn(
              "w-full justify-start text-left font-normal h-9 px-2.5",
              !displayText && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 size-4" />
            {displayText || field.placeholder || "Chọn khoảng ngày"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={{ from, to }}
            onSelect={(range) => {
              if (range?.from && range?.to) {
                onChange(field.name, [
                  dayjs(range.from).format("YYYY-MM-DD"),
                  dayjs(range.to).format("YYYY-MM-DD"),
                ]);
                setOpen(false);
              } else if (range?.from) {
                onChange(field.name, [
                  dayjs(range.from).format("YYYY-MM-DD"),
                  "",
                ]);
              } else {
                onChange(field.name, null);
              }
            }}
            numberOfMonths={2}
            disabled={
              field.disabledDate
                ? (d: Date) => field.disabledDate!(dayjs(d))
                : undefined
            }
          />
        </PopoverContent>
      </Popover>
    );
  },
);

const Editor = ({
  value,
  onTextChange,
  style,
  placeholder,
}: {
  value?: string;
  onTextChange?: (e: { htmlValue: string }) => void;
  style?: React.CSSProperties;
  placeholder?: string;
}) => {
  return (
    <Textarea
      value={String(value ?? "")}
      onChange={(e) => onTextChange?.({ htmlValue: e.target.value })}
      style={style}
      placeholder={placeholder}
    />
  );
};

interface FieldItemProps {
  field: FormField;
  value: any;
  onChange: (key: string, value: any) => void;
  setRef: (name: string, el: HTMLElement | null) => void;
  getValues: () => Record<string, any>;
  allValues?: Record<string, any>;
}

function FormSelectField({
  field,
  value,
  onChange,
  setRef,
}: {
  field: FormField;
  value: any;
  onChange: (key: string, value: any) => void;
  setRef: (el: HTMLElement | null) => void;
}) {
  const anchorRef = useComboboxAnchor();
  const options =
    field.options && field.options.length > 0
      ? field.options.map((o) => ({
          label: o.name,
          value: o.value ?? o.id,
        }))
      : [];
  const stringValue =
    value === null || value === undefined ? "" : String(value);
  const selected = options.find((opt) => String(opt.value) === stringValue);
  const placeholder = field.placeholder ?? "Không có lựa chọn";

  return (
    <div ref={setRef}>
      <RequiredLabel label={field.label} required={field.required} />
      <Combobox
        value={stringValue}
        onValueChange={(val) => {
          const strValue = String(val || "");
          if (!strValue) {
            onChange(field.name, undefined);
            return;
          }
          const matched = options.find((opt) => String(opt.value) === strValue);
          onChange(field.name, matched ? matched.value : strValue);
        }}
        disabled={field.disabled}
      >
        <div ref={anchorRef} className="w-full">
          <ComboboxTrigger
            className={cn(
              "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
              !stringValue && "text-muted-foreground",
            )}
          >
            <ComboboxValue>{selected?.label || placeholder}</ComboboxValue>
          </ComboboxTrigger>
        </div>
        <ComboboxContent
          anchor={anchorRef}
          className="min-w-0 w-[--anchor-width]"
        >
          <ComboboxList>
            {options.map((opt) => (
              <ComboboxItem key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

function FormMultiSelectField({
  field,
  value,
  onChange,
  setRef,
}: {
  field: FormField;
  value: any;
  onChange: (key: string, value: any) => void;
  setRef: (el: HTMLElement | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedValues = useMemo((): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) return value.map((v) => String(v));
    return [String(value)];
  }, [value]);

  const options = useMemo(() => {
    if (!field.options) return [];
    return field.options.map((opt) => ({
      label: opt.name || (opt as any).label || String(opt.value ?? opt.id),
      value: String(opt.value ?? opt.id),
    }));
  }, [field.options]);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    const s = search.toLowerCase();
    return options.filter((opt) => opt.label.toLowerCase().includes(s));
  }, [options, search]);

  const selectedOptions = useMemo(() => {
    return options.filter((opt) => selectedValues.includes(opt.value));
  }, [options, selectedValues]);

  const handleToggle = (optValue: string) => {
    const next = selectedValues.includes(optValue)
      ? selectedValues.filter((v) => v !== optValue)
      : [...selectedValues, optValue];
    onChange(field.name, next);
  };

  const handleRemove = (optValue: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = selectedValues.filter((v) => v !== optValue);
    onChange(field.name, next);
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(field.name, []);
  };

  return (
    <div ref={setRef} className="w-full">
      <RequiredLabel label={field.label} required={field.required} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div
            role="combobox"
            aria-expanded={open}
            tabIndex={field.disabled ? -1 : 0}
            className={cn(
              "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-2.5 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 cursor-pointer",
              field.disabled &&
                "cursor-not-allowed opacity-50 pointer-events-none",
            )}
          >
            {selectedOptions.length === 0 ? (
              <span className="text-muted-foreground text-sm">
                {field.placeholder || "Chọn..."}
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-1">
                {selectedOptions.map((opt) => (
                  <span
                    key={opt.value}
                    className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground border border-secondary"
                  >
                    <span>{opt.label}</span>
                    <button
                      type="button"
                      onClick={(e) => handleRemove(opt.value, e)}
                      className="hover:text-destructive hover:bg-black/5 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="ml-auto flex items-center gap-1 shrink-0 pl-1">
              {selectedOptions.length > 0 && !field.disabled && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-muted-foreground hover:text-foreground p-0.5 rounded-full hover:bg-muted"
                  title="Xóa tất cả"
                >
                  <X className="size-3.5" />
                </button>
              )}
              <ChevronDownIcon className="size-4 text-muted-foreground" />
            </div>
          </div>
        </PopoverTrigger>

        <PopoverContent
          className="w-72 p-2"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="mb-2">
            <Input
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1">
            {filteredOptions.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2 text-center">
                Không tìm thấy kết quả
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => handleToggle(opt.value)}
                    className={cn(
                      "flex items-center justify-between px-2 py-1.5 hover:bg-muted rounded-md cursor-pointer text-xs font-medium transition-colors",
                      isSelected && "bg-muted/60 text-foreground font-semibold",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleToggle(opt.value)}
                      />
                      <span>{opt.label}</span>
                    </div>
                    {isSelected && (
                      <Check className="size-3.5 text-primary shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

const FieldItem = memo(
  ({
    field,
    value,
    onChange,
    setRef,
    getValues,
    allValues,
  }: FieldItemProps) => {
    const { theme } = useTheme();

    const commonProps = {
      style: { width: "100%", ...(field.inputStyle || {}) },
      disabled: field.disabled,
    };

    const handleSetRef = (el: HTMLElement | null) => setRef(field.name, el);

    switch (field.type) {
      case "input":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              value={String(value ?? "")}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );
      case "email":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              type="email"
              value={String(value ?? "")}
              placeholder={field.placeholder || "example@email.com"}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );

      case "phoneNumber":
        return (
          <div ref={handleSetRef} className="phone-input-container">
            <RequiredLabel label={field.label} required={field.required} />
            <PhoneInput
              country={"vn"}
              value={value as string}
              onChange={(phone) => onChange(field.name, phone)}
              inputStyle={{
                width: "100%",
                height: "36px",
                fontSize: "14px",
                borderRadius: "6px",
                borderColor: theme === "dark" ? "#424b57" : "#e2e8f0",
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              buttonStyle={{
                height: "36px",
                borderColor: theme === "dark" ? "#424b57" : "#e2e8f0",
                backgroundColor: theme === "dark" ? "#262626" : "#f8f9fa",
                borderRadius: "6px 0 0 6px",
              }}
              dropdownStyle={{
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              searchStyle={{
                backgroundColor: theme === "dark" ? "#262626" : "#ffffff",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
              placeholder={field.placeholder || "Số điện thoại"}
              disabled={field.disabled}
              enableSearch={true}
            />
          </div>
        );
      case "textarea":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Textarea
              value={String(value ?? "")}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={4}
              {...commonProps}
            />
          </div>
        );
      case "tags": {
        const display = Array.isArray(value)
          ? value.join(", ")
          : String(value ?? "");
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              value={display}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              {...commonProps}
            />
          </div>
        );
      }
      case "json": {
        const display =
          value != null && typeof value === "object"
            ? JSON.stringify(value, null, 2)
            : String(value ?? "");
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Textarea
              value={display}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={6}
              {...commonProps}
            />
          </div>
        );
      }
      case "features": {
        const display = Array.isArray(value)
          ? value.join("\n")
          : String(value ?? "");
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Textarea
              value={display}
              placeholder={field.placeholder}
              onChange={(e) => onChange(field.name, e.target.value)}
              rows={6}
              {...commonProps}
            />
          </div>
        );
      }
      case "richtext":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Editor
              value={String(value ?? "")}
              onTextChange={(e) => onChange(field.name, e.htmlValue || "")}
              style={{ height: "350px" }}
              placeholder={field.placeholder}
            />
          </div>
        );
      case "currency":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <InputPriceVietnam
              value={value as number | string}
              onChange={(val) => onChange(field.name, val)}
              disabled={field.disabled}
              placeholder={field.placeholder || "0"}
              min={field.min}
              max={field.max}
              suffix={field.currencySymbol || "VNĐ"}
            />
          </div>
        );
      case "number":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <Input
              type="number"
              value={(value ?? "") as string | number}
              onChange={(e) =>
                onChange(
                  field.name,
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
              {...commonProps}
            />
          </div>
        );
      case "select":
        return (
          <FormSelectField
            field={field}
            value={value}
            onChange={onChange}
            setRef={handleSetRef}
          />
        );
      case "multiselect":
        return (
          <FormMultiSelectField
            field={field}
            value={value}
            onChange={onChange}
            setRef={handleSetRef}
          />
        );
      case "timePicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <TimePicker
              value={value as string}
              onChange={(val) => onChange(field.name, val)}
              disabled={field.disabled}
              placeholder={field.placeholder || "00:00"}
              format={(field.formatString as any) || "HH:mm"}
            />
          </div>
        );
      case "datepicker":
      case "datetimepicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <CustomCalendar
              field={field}
              value={value}
              onChange={onChange}
              commonProps={commonProps}
            />
          </div>
        );
      case "daterangepicker":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <CustomDateRangePicker
              field={field}
              value={value}
              onChange={onChange}
              commonProps={commonProps}
            />
          </div>
        );
      case "switch":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <div className="flex items-center h-9">
              <Switch
                id={field.name}
                checked={!!value}
                onCheckedChange={(checked) => onChange(field.name, checked)}
                disabled={field.disabled}
              />
            </div>
          </div>
        );
      case "checkbox":
        return (
          <div ref={handleSetRef} className="flex flex-col justify-end h-full">
            <div className="flex items-center h-9 gap-2">
              <Checkbox
                id={field.name}
                checked={(value as boolean) || false}
                onCheckedChange={(checked) => onChange(field.name, checked)}
                disabled={field.disabled}
              />
              <label
                htmlFor={field.name}
                className="cursor-pointer select-none text-sm font-medium leading-none"
              >
                {field.label}
                {field.required && <span className="ml-1 text-red-500">*</span>}
              </label>
            </div>
          </div>
        );
      case "radioGroup":
        return (
          <div ref={handleSetRef}>
            <RequiredLabel label={field.label} required={field.required} />
            <RadioGroup
              value={value as string | undefined}
              onValueChange={(val) => onChange(field.name, val)}
            >
              <div className="flex flex-wrap gap-3">
                {field.options?.map((opt) => (
                  <div
                    key={String(opt.value)}
                    className="flex items-center gap-2"
                  >
                    <RadioGroupItem
                      value={String(opt.value)}
                      id={`${field.name}_${opt.value}`}
                    />
                    <label
                      htmlFor={`${field.name}_${opt.value}`}
                      className="cursor-pointer"
                    >
                      {opt.name}
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>
        );
      case "file":
      case "image":
        return (
          <div ref={handleSetRef} className="w-full">
            <FileUploadCustom
              label={field.label}
              required={field.required}
              initValue={value as string | null | undefined}
              onFileUploaded={(uploadedData) => {
                if (
                  field.isSingle &&
                  uploadedData &&
                  !Array.isArray(uploadedData)
                ) {
                  onChange(field.name, uploadedData.fileUrl);
                } else {
                  onChange(field.name, uploadedData);
                }
              }}
              type={field.type === "image" ? "image" : field.fileType || "all"}
              mode={field.isSingle ? "single" : "multi"}
              maxSize={field.maxSize || 10}
              disabled={field.disabled}
              className="w-full"
            />
          </div>
        );
      case "action":
        return (
          <div ref={handleSetRef}>
            <Button onClick={() => field.onAction?.(getValues())}>
              <Check className="size-4" />
              {field.buttonText || field.label || "Thực hiện"}
            </Button>
          </div>
        );
      case "tab":
        return (
          <div
            ref={handleSetRef}
            className="w-full my-4 pt-1 pb-2"
            style={{ gridColumn: "span 24" }}
          >
            <Tabs defaultValue="0" className="w-full">
              <TabsList className="mb-4 h-9 p-1 bg-muted/60 rounded-lg inline-flex">
                {field.tabFields?.map((_, index) => (
                  <TabsTrigger
                    key={index}
                    value={String(index)}
                    className="px-5 py-1 text-xs font-semibold data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs rounded-md transition-all"
                  >
                    {index === 0 ? "Tiếng Việt" : "Tiếng Anh"}
                  </TabsTrigger>
                ))}
              </TabsList>
              {field.tabFields?.map((tabFields, index) => (
                <TabsContent
                  key={index}
                  value={String(index)}
                  className="mt-1 space-y-4"
                >
                  <div
                    className="grid gap-5"
                    style={{
                      gridTemplateColumns: "repeat(24, minmax(0, 1fr))",
                    }}
                  >
                    {tabFields.map((subField) => (
                      <div
                        key={subField.name}
                        className="h-full"
                        style={{
                          gridColumn:
                            subField.gridColumn || `span ${subField.col || 24}`,
                        }}
                      >
                        <FieldItem
                          field={subField}
                          value={allValues?.[subField.name]}
                          onChange={onChange}
                          setRef={setRef}
                          getValues={getValues}
                          allValues={allValues}
                        />
                      </div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        );
      case "custom":
        return field.render ? (
          <div>
            <RequiredLabel label={field.label} required={field.required} />
            {field.render({
              value,
              onChange: (val: any) => onChange(field.name, val),
            })}
          </div>
        ) : null;
      default:
        return null;
    }
  },
  (prev, next) => {
    const valueChanged = prev.value !== next.value;
    const typeChanged = prev.field.type !== next.field.type;
    const disabledChanged = prev.field.disabled !== next.field.disabled;
    const allValuesChanged = !isDeepEqual(prev.allValues, next.allValues);
    const optionsChanged = !isDeepEqual(prev.field.options, next.field.options);
    const renderChanged = prev.field.render !== next.field.render;
    const labelChanged = prev.field.label !== next.field.label;
    const placeholderChanged =
      prev.field.placeholder !== next.field.placeholder;
    const minChanged = prev.field.min !== next.field.min;
    const maxChanged = prev.field.max !== next.field.max;
    return (
      !valueChanged &&
      !typeChanged &&
      !disabledChanged &&
      !allValuesChanged &&
      !optionsChanged &&
      !renderChanged &&
      !labelChanged &&
      !placeholderChanged &&
      !minChanged &&
      !maxChanged
    );
  },
);

function flattenFields(fields: FormField[]): FormField[] {
  const result: FormField[] = [];
  for (const field of fields) {
    if (field.type === "tab" && field.tabFields) {
      field.tabFields.forEach((tabFieldArray) => {
        result.push(...tabFieldArray);
      });
    } else {
      result.push(field);
    }
  }
  return result;
}

function normalizeValues(
  values: Record<string, any>,
  fields: FormField[],
): Record<string, any> {
  const flatFields = flattenFields(fields);
  const result = { ...values };

  for (const field of flatFields) {
    if (field.type === "datepicker" || field.type === "datetimepicker") {
      const val = result[field.name];
      if (val instanceof Date) {
        result[field.name] = dayjs(val).toISOString();
      } else if (val && typeof val === "string") {
        continue;
      } else if (val == null) {
        result[field.name] = undefined;
      }
    }

    if (field.type === "tags") {
      const val = result[field.name];
      if (typeof val === "string") {
        result[field.name] = val
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      } else if (!Array.isArray(val)) {
        result[field.name] = [];
      }
    }

    if (field.type === "json") {
      const val = result[field.name];
      if (typeof val === "string") {
        const raw = val.trim();
        if (!raw) {
          result[field.name] = null;
        } else {
          try {
            result[field.name] = JSON.parse(raw);
          } catch {
            result[field.name] = null;
          }
        }
      } else if (val === undefined) {
        result[field.name] = null;
      }
    }

    if (field.type === "features") {
      const val = result[field.name];
      if (typeof val === "string") {
        result[field.name] = val
          .split(/\r?\n/)
          .map((v) => v.trim())
          .filter(Boolean);
      } else if (!Array.isArray(val)) {
        result[field.name] = [];
      }
    }
    if (field.type === "checkbox") {
      result[field.name] = result[field.name] === true;
    }
  }

  return result;
}

function useRenderFormCustom(
  fields: FormField[],
  initialValues: Record<string, any> = {},
  onChangeValue?: (allValues: Record<string, any>) => void,
) {
  const [values, setValues] = useState<Record<string, any>>(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      return initialValues;
    }
    return {};
  });
  const [errorField, setErrorField] = useState<string | null>(null);
  const fieldRefs = useRef<Record<string, HTMLElement>>({});
  const { showToast } = useToast();

  useEffect(() => {
    if (errorField && fieldRefs.current[errorField]) {
      const element = fieldRefs.current[errorField];
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => {
        if (typeof (element as HTMLElement).focus === "function") {
          (element as HTMLElement).focus();
        }
        const input = element.querySelector(
          "input, textarea, select",
        ) as HTMLElement | null;
        input?.focus();
      }, 300);
      setErrorField(null);
    }
  }, [errorField]);

  const handleChange = useCallback(
    (key: string, value: any) => {
      const allFields = flattenFields(fields);
      const targetField = allFields.find((f) => f.name === key);
      targetField?.onChange?.(value);

      const nextValues = { ...values, [key]: value };
      setValues(nextValues);
      if (onChangeValue) {
        onChangeValue(nextValues);
      }
    },
    [fields, onChangeValue, values],
  );

  const handleSetRef = useCallback((name: string, el: HTMLElement | null) => {
    if (el) fieldRefs.current[name] = el;
  }, []);

  const getValues = useCallback(
    () => normalizeValues({ ...values }, fields),
    [values, fields],
  );

  const setValuesExternal = useCallback(
    (newValues: Record<string, any>) =>
      setValues((prev) => ({ ...prev, ...newValues })),
    [],
  );

  const resetFields = useCallback(
    () => setValues(initialValues),
    [initialValues],
  );

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      );
  };

  const validateFields = useCallback(async () => {
    const allFields = flattenFields(fields);

    for (const field of allFields) {
      const val = values[field.name];

      if (
        field.required &&
        (val === undefined ||
          val === "" ||
          val === null ||
          (Array.isArray(val) && val.length === 0))
      ) {
        showToast({
          type: "error",
          title: "Lỗi",
          message: "Trường này là bắt buộc",
        });
        setErrorField(field.name);
        return false;
      }

      if (field.type === "email" && val) {
        if (!validateEmail(val as string)) {
          showToast({
            type: "error",
            title: "Lỗi",
            message: "Email không hợp lệ",
          });
          setErrorField(field.name);
          return false;
        }
      }

      if (field.type === "phoneNumber" && val) {
        if (typeof val === "string" && val.length < 8) {
          showToast({
            type: "error",
            title: "Lỗi",
            message: "Số điện thoại không hợp lệ",
          });
          setErrorField(field.name);
          return false;
        }
      }

      if (field.type === "json" && val && typeof val === "string") {
        try {
          JSON.parse(val);
        } catch {
          showToast({
            type: "error",
            title: "Lỗi",
            message: `${field.label} không đúng định dạng JSON`,
          });
          setErrorField(field.name);
          return false;
        }
      }
    }
    return true;
  }, [fields, values, showToast]);

  const renderField = useCallback(
    (field: FormField) => {
      return (
        <FieldItem
          key={field.name}
          field={field}
          value={values[field.name]}
          onChange={handleChange}
          setRef={handleSetRef}
          getValues={getValues}
          allValues={values}
        />
      );
    },
    [values, handleChange, handleSetRef, getValues],
  );

  return {
    renderField,
    getValues,
    setValues: setValuesExternal,
    resetFields,
    validateFields,
  };
}

export { useRenderFormCustom };
