import React from "react";
import { cn } from "@/lib/utils";

const colorStyles: Record<string, string> = {
  // Severities
  success:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
  info: "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400",
  warning:
    "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  danger: "bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400",
  secondary: "bg-muted text-muted-foreground border-border",

  // Tailwind / enum colors
  emerald:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
  green:
    "bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400",
  sky: "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400",
  blue: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400",
  amber:
    "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  yellow:
    "bg-yellow-500/10 text-yellow-600 border-yellow-500/20 dark:text-yellow-400",
  orange:
    "bg-orange-500/10 text-orange-600 border-orange-500/20 dark:text-orange-400",
  red: "bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400",
  rose: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400",
  purple:
    "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400",
  violet:
    "bg-violet-500/10 text-violet-600 border-violet-500/20 dark:text-violet-400",
  indigo:
    "bg-indigo-500/10 text-indigo-600 border-indigo-500/20 dark:text-indigo-400",
  teal: "bg-teal-500/10 text-teal-600 border-teal-500/20 dark:text-teal-400",
  lime: "bg-lime-500/10 text-lime-600 border-lime-500/20 dark:text-lime-400",
  cyan: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20 dark:text-cyan-400",
  gray: "bg-gray-500/10 text-gray-600 border-gray-500/20 dark:text-gray-400",
  zinc: "bg-zinc-500/10 text-zinc-600 border-zinc-500/20 dark:text-zinc-400",
  slate:
    "bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400",
};

export interface StatusTagItem {
  name?: string;
  label?: string;
  value?: string;
  code?: string;
  color?: string;
  severity?: string;
  [key: string]: any;
}

export interface StatusTagProps {
  /** Name/text to display from enum or api */
  name?: React.ReactNode;
  /** Value or text (legacy & alternative) */
  value?: React.ReactNode;
  /** Label (alternative) */
  label?: React.ReactNode;
  /** Text (alternative) */
  text?: React.ReactNode;
  /** Direct children */
  children?: React.ReactNode;

  /** Enum item or API object containing name/label/color/severity */
  item?: StatusTagItem | null;

  /** Color from enum, API (hex #3B82F6, named color 'emerald', 'sky', etc.), or severity */
  color?: string;
  /** Legacy severity ('success' | 'info' | 'warning' | 'danger' | 'secondary') */
  severity?: string;
  /** Custom className for color styling */
  colorClass?: string;

  /** Additional className */
  className?: string;
  /** Custom inline style */
  style?: React.CSSProperties;
}

export function StatusTag({
  name,
  value,
  label,
  text,
  children,
  item,
  color,
  severity,
  colorClass,
  className,
  style,
}: StatusTagProps) {
  const displayText =
    children ??
    name ??
    label ??
    text ??
    item?.name ??
    item?.label ??
    item?.value ??
    value;

  // Resolve color key or raw color: priority color > item.color > severity > item.severity
  const targetColor = color ?? item?.color ?? severity ?? item?.severity;

  let resolvedClass = colorClass;
  let inlineStyle: React.CSSProperties | undefined = style;

  if (!resolvedClass && targetColor) {
    const lowerKey = targetColor.toLowerCase();
    if (colorStyles[lowerKey]) {
      resolvedClass = colorStyles[lowerKey];
    } else {
      // Hex, rgb, rgba, hsl, or custom CSS color string
      const isHex = /^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(
        targetColor,
      );
      const isHex7 = isHex && targetColor.length === 7;

      inlineStyle = {
        color: targetColor,
        borderColor: isHex7
          ? `${targetColor}33`
          : `color-mix(in srgb, ${targetColor} 25%, transparent)`,
        backgroundColor: isHex7
          ? `${targetColor}1a`
          : `color-mix(in srgb, ${targetColor} 12%, transparent)`,
        ...style,
      };
    }
  }

  // Fallback if no color or class provided
  if (!resolvedClass && !inlineStyle?.backgroundColor) {
    resolvedClass = colorStyles.secondary;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border",
        resolvedClass,
        className,
      )}
      style={inlineStyle}
    >
      {displayText}
    </span>
  );
}
