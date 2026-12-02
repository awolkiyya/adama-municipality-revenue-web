
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  LoaderCircle,
  MoreVertical,
} from "lucide-react";

import {
  useFileActions,
} from "@/hooks/files/use-file-actions";

import type {
  FileReference,
} from "@/services/files/file.service";

import {
  getAvailableFileActions,
} from "@/types/file-types";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type FileActionMenuProps = {
  file: FileReference;

  onPreview?: (file: FileReference) => void;

  onDownloaded?: () => void;

  className?: string;

  disabled?: boolean;
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function FileActionMenu({
  file,
  onPreview,
  onDownloaded,
  className = "",
  disabled = false,
}: FileActionMenuProps) {
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const {
    openFile,
    downloadFile,
    isOpening,
    isDownloading,
  } = useFileActions();

  /*
  |--------------------------------------------------------------------------
  | File Identity
  |--------------------------------------------------------------------------
  */

  const fileId = file.uuid || file.id;

  /*
  |--------------------------------------------------------------------------
  | Operation States
  |--------------------------------------------------------------------------
  */

  const opening = isOpening(fileId);

  const downloading = isDownloading(fileId);

  const processing = opening || downloading;

  /*
  |--------------------------------------------------------------------------
  | Available Actions
  |--------------------------------------------------------------------------
  |
  | FileReference uses Laravel API field names.
  | FileMetadata uses normalized frontend field names.
  |
  */

  const actions = getAvailableFileActions({
    name: file.original_name,
    mimeType: file.mime_type,
    extension: file.extension,
  });

  const canPreview = actions.includes("preview");

  const canOpen = actions.includes("open");

  const canDownload = actions.includes("download");

  const hasActions =
    canPreview || canOpen || canDownload;

  /*
  |--------------------------------------------------------------------------
  | Close Menu
  |--------------------------------------------------------------------------
  */

  const closeMenu = () => {
    setOpen(false);
  };

  /*
  |--------------------------------------------------------------------------
  | Outside Click and Escape Handling
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown,
    );

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [open]);

  /*
  |--------------------------------------------------------------------------
  | Preview
  |--------------------------------------------------------------------------
  */

  const handlePreview = () => {
    if (!canPreview || disabled || processing) {
      return;
    }

    closeMenu();

    onPreview?.(file);
  };

  /*
  |--------------------------------------------------------------------------
  | Open
  |--------------------------------------------------------------------------
  */

  const handleOpen = async () => {
    if (!canOpen || disabled || processing) {
      return;
    }

    closeMenu();

    await openFile(file);
  };

  /*
  |--------------------------------------------------------------------------
  | Download
  |--------------------------------------------------------------------------
  */

  const handleDownload = async () => {
    if (!canDownload || disabled || processing) {
      return;
    }

    closeMenu();

    await downloadFile(file);

    onDownloaded?.();
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div
      ref={menuRef}
      className={`relative inline-flex ${className}`}
    >
      {/* Menu Trigger */}

      <button
        type="button"
        disabled={disabled || !hasActions}
        onClick={() => setOpen((previous) => !previous)}
        aria-label="File actions"
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {/* Dropdown Menu */}

      {open && (
        <div
          role="menu"
          aria-label="File actions menu"
          className="absolute right-0 top-full z-50 mt-2 min-w-48 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {/* Preview */}

          {canPreview && (
            <button
              type="button"
              role="menuitem"
              disabled={disabled || processing}
              onClick={handlePreview}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              <Eye className="h-4 w-4 text-muted-foreground" />

              <span>Preview</span>
            </button>
          )}

          {/* Open */}

          {canOpen && (
            <button
              type="button"
              role="menuitem"
              disabled={disabled || processing}
              onClick={handleOpen}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              {opening ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              )}

              <span>
                {opening
                  ? "Opening..."
                  : "Open in new tab"}
              </span>
            </button>
          )}

          {/* Download */}

          {canDownload && (
            <button
              type="button"
              role="menuitem"
              disabled={disabled || processing}
              onClick={handleDownload}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              {downloading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-muted-foreground" />
              )}

              <span>
                {downloading
                  ? "Downloading..."
                  : "Download"}
              </span>
            </button>
          )}

          {/* No Available Actions */}

          {!hasActions && (
            <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />

              <span>No available actions</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FileActionMenu;
