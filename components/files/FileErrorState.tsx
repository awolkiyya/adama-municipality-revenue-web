
"use client";

import {
  AlertCircle,
  FileWarning,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export type FileErrorType =
  | "not-found"
  | "access-denied"
  | "network"
  | "unsupported"
  | "load-failed"
  | "download-failed";

type FileErrorStateProps = {
  type?: FileErrorType;
  title?: string;
  message?: string;
  filename?: string;
  onRetry?: () => void;
  onClose?: () => void;
  className?: string;
  compact?: boolean;
};

type ErrorContent = {
  title: string;
  message: string;
  icon: typeof AlertCircle;
};

const ERROR_CONTENT: Record<
  FileErrorType,
  ErrorContent
> = {
  "not-found": {
    title: "File not found",
    message:
      "The requested file could not be found. It may have been moved or deleted.",
    icon: FileWarning,
  },

  "access-denied": {
    title: "Access denied",
    message:
      "You do not have permission to access this file.",
    icon: ShieldAlert,
  },

  network: {
    title: "Connection problem",
    message:
      "The file could not be loaded because of a network problem. Check your connection and try again.",
    icon: AlertCircle,
  },

  unsupported: {
    title: "Preview not supported",
    message:
      "This file type cannot be previewed in your browser. Download the file to open it with a compatible application.",
    icon: FileWarning,
  },

  "load-failed": {
    title: "Unable to load file",
    message:
      "Something went wrong while loading this file. Please try again.",
    icon: AlertCircle,
  },

  "download-failed": {
    title: "Download failed",
    message:
      "The file could not be downloaded. Please try again.",
    icon: AlertCircle,
  },
};

export function FileErrorState({
  type = "load-failed",
  title,
  message,
  filename,
  onRetry,
  onClose,
  className = "",
  compact = false,
}: FileErrorStateProps) {
  const content = ERROR_CONTENT[type];

  const Icon = content.icon;

  const displayTitle = title ?? content.title;

  const displayMessage = message ?? content.message;

  return (
    <div
      role="alert"
      aria-live="polite"
      className={[
        "flex w-full flex-col items-center justify-center",
        "rounded-xl border border-destructive/20",
        "bg-destructive/5 text-center",
        compact ? "gap-2 p-4" : "gap-4 p-8",
        className,
      ].join(" ")}
    >
      {/* Icon */}

      <div
        className={[
          "flex shrink-0 items-center justify-center",
          "rounded-full bg-destructive/10 text-destructive",
          compact ? "size-10" : "size-14",
        ].join(" ")}
      >
        <Icon
          className={
            compact
              ? "size-5"
              : "size-7"
          }
          aria-hidden="true"
        />
      </div>

      {/* Error Information */}

      <div className="max-w-md space-y-1">
        <h3
          className={[
            "font-semibold text-foreground",
            compact ? "text-sm" : "text-base",
          ].join(" ")}
        >
          {displayTitle}
        </h3>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {displayMessage}
        </p>

        {filename && (
          <p
            className="break-all pt-1 text-xs text-muted-foreground"
            title={filename}
          >
            {filename}
          </p>
        )}
      </div>

      {/* Actions */}

      {(onRetry || onClose) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
            >
              <RefreshCw className="mr-2 size-4" />
              Try again
            </Button>
          )}

          {onClose && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
