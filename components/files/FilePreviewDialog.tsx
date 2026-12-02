
"use client";

import {
  useEffect,
  useRef,
} from "react";

import {
  X,
  FileText,
} from "lucide-react";

import type {
  FileReference,
} from "@/services/files/file.service";

import {
  FilePreview,
} from "./FilePreview";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type FilePreviewDialogProps = {
  open: boolean;
  file: FileReference | null;
  onClose: () => void;
  title?: string;
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function FilePreviewDialog({
  open,
  file,
  onClose,
  title,
}: FilePreviewDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  /*
  |--------------------------------------------------------------------------
  | Keyboard and Scroll Handling
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!open || !file) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | Basic Focus Trap
      |--------------------------------------------------------------------------
      */

      if (event.key === "Tab" && dialogRef.current) {
        const focusableElements =
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
          );

        if (focusableElements.length === 0) {
          event.preventDefault();
          return;
        }

        const firstElement = focusableElements[0];

        const lastElement =
          focusableElements[focusableElements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === firstElement
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [open, file, onClose]);

  /*
  |--------------------------------------------------------------------------
  | Close Dialog
  |--------------------------------------------------------------------------
  */

  const handleBackdropClick = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  if (!open || !file) {
    return null;
  }

  const dialogTitle =
    title || file.original_name || "File preview";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="file-preview-dialog-title"
        aria-describedby="file-preview-dialog-description"
        tabIndex={-1}
        className="flex h-[90vh] max-h-[900px] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-background shadow-2xl outline-none"
      >
        {/* Header */}

        <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-5 w-5 shrink-0 text-primary" />

            <div className="min-w-0">
              <h2
                id="file-preview-dialog-title"
                className="truncate text-sm font-semibold"
              >
                {dialogTitle}
              </h2>

              <p
                id="file-preview-dialog-description"
                className="sr-only"
              >
                File preview dialog. Press Escape to close.
              </p>
            </div>
          </div>

          {/* Close Button */}

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close file preview"
            title="Close preview"
            className="shrink-0 rounded-md p-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Preview Content */}

        <div className="min-h-0 flex-1 overflow-hidden">
          <FilePreview
            file={file}
            showToolbar
            className="h-full rounded-none border-0"
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}

export default FilePreviewDialog;
