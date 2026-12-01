
"use client";

import type { ReactNode } from "react";
import {
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type RevenueCollectionFiltersProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReset: () => void;
  onApply: () => void;
  children: ReactNode;
  applyDisabled?: boolean;
  title?: string;
  description?: string;
};

export function RevenueCollectionFilters({
  open,
  onOpenChange,
  onReset,
  onApply,
  children,
  applyDisabled = false,
  title = "Filter revenue report",
  description = "Refine the report using the available collection and administrative filters.",
}: RevenueCollectionFiltersProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <SheetHeader className="border-b px-5 py-5 text-left">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <SlidersHorizontal className="size-4" />
            </div>

            <div className="min-w-0">
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription className="mt-1">
                {description}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-6">
            {children}
          </div>
        </div>

        <SheetFooter className="flex-row border-t bg-background px-5 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className="flex-1"
          >
            <RotateCcw className="mr-2 size-4" />
            Reset
          </Button>

          <Button
            type="button"
            onClick={onApply}
            disabled={applyDisabled}
            className="flex-1"
          >
            Apply filters
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close filters"
            onClick={() => onOpenChange(false)}
          >
            <X className="size-4" />
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
