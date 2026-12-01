
"use client";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

type RevenueCollectionErrorProps = {
  message?: string;
  onRetry: () => void;
  isRetrying?: boolean;
};

export function RevenueCollectionError({
  message = "We couldn't load the revenue collection report.",
  onRetry,
  isRetrying = false,
}: RevenueCollectionErrorProps) {
  return (
    <Card className="border-destructive/20 shadow-none">
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="size-6 text-destructive" />
        </div>

        <h3 className="mt-4 text-base font-semibold">
          Unable to load report
        </h3>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {message}
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={onRetry}
          disabled={isRetrying}
        >
          <RefreshCw
            className={`mr-2 size-4 ${
              isRetrying ? "animate-spin" : ""
            }`}
          />

          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
      </CardContent>
    </Card>
  );
}
