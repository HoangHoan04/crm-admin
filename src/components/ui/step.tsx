import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import * as React from "react";

export interface StepItem {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface StepperProps {
  steps: (StepItem | string)[];
  currentStep: number;
  onStepClick?: (stepNumber: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepperProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < currentStep;
        const isCurrent = stepNumber === currentStep;
        const title = typeof step === "string" ? step : step.title;
        const description =
          typeof step === "string" ? undefined : step.description;

        return (
          <React.Fragment key={index}>
            <div
              className={cn(
                "flex items-center gap-2.5 transition-all select-none",
                onStepClick && isCompleted ? "cursor-pointer" : "",
              )}
              onClick={() => {
                if (onStepClick && isCompleted) {
                  onStepClick(stepNumber);
                }
              }}
            >
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all shadow-xs",
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : isCurrent
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground border border-border",
                )}
              >
                {isCompleted ? (
                  <Check className="size-3.5 stroke-[3]" />
                ) : (
                  stepNumber
                )}
              </div>
              <div className="flex flex-col">
                <span
                  className={cn(
                    "text-xs font-semibold sm:text-sm whitespace-nowrap",
                    isCurrent
                      ? "text-primary"
                      : isCompleted
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  {title}
                </span>
                {description && (
                  <span className="text-[11px] text-muted-foreground hidden md:inline">
                    {description}
                  </span>
                )}
              </div>
            </div>

            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 min-w-4 transition-colors mx-2",
                  isCompleted ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default Stepper;
