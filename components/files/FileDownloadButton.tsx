
"use client";

import {
  Download,
  LoaderCircle,
} from "lucide-react";

import {
  useFileActions,
} from "@/hooks/files/use-file-actions";

import type {
  FileReference,
} from "@/services/files/file.service";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type FileDownloadButtonProps = {
  file: FileReference;

  className?: string;

  disabled?: boolean;

  onDownloaded?: () => void;

  label?: string;

  showIcon?: boolean;
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function FileDownloadButton({
  file,
  className = "",
  disabled = false,
  onDownloaded,
  label = "Download",
  showIcon = true,
}: FileDownloadButtonProps) {
  const {
    downloadFile,
    isDownloading,
  } = useFileActions();

  const fileId = file.uuid || file.id;

  const downloading = isDownloading(fileId);

  /*
  |--------------------------------------------------------------------------
  | Download Handler
  |--------------------------------------------------------------------------
  */

  const handleDownload = async () => {
    if (disabled || downloading) {
      return;
    }

    await downloadFile(file);

    onDownloaded?.();
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <button
      type="button"
      disabled={disabled || downloading}
      onClick={handleDownload}
      aria-label={
        downloading
          ? "Downloading file"
          : label
      }
      className={`inline-flex items-center justify-center gap-2 rounded-md border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 ${className}`}
    >
      {downloading ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : showIcon ? (
        <Download className="h-4 w-4" />
      ) : null}

      <span>
        {downloading
          ? "Downloading..."
          : label}
      </span>
    </button>
  );
}

export default FileDownloadButton;
