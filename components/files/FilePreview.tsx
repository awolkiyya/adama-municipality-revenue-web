
"use client";

import {
  Download,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

import {
  usePrivateFile,
} from "@/hooks/files/use-private-file";

import {
  useFileActions,
} from "@/hooks/files/use-file-actions";

import type {
  FileReference,
} from "@/services/files/file.service";

import {
  FileViewer,
} from "./FileViewer";

import {
  getFileCategory,
  type FileMetadata,
} from "@/types/file-types";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type FilePreviewProps = {
  file: FileReference;
  className?: string;
  showToolbar?: boolean;
  onClose?: () => void;
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function FilePreview({
  file,
  className = "",
  showToolbar = true,
  onClose,
}: FilePreviewProps) {
  /*
  |--------------------------------------------------------------------------
  | File Loading
  |--------------------------------------------------------------------------
  */

  const {
    url,
    loading,
    error,
    reload,
    filename,
    mimeType,
  } = usePrivateFile(file);

  /*
  |--------------------------------------------------------------------------
  | File Actions
  |--------------------------------------------------------------------------
  */

  const {
    downloadFile,
    openFile,
    isDownloading,
    isOpening,
  } = useFileActions();

  /*
  |--------------------------------------------------------------------------
  | File Metadata
  |--------------------------------------------------------------------------
  */

  const fileId = file.uuid || file.id;

  const displayFilename =
    filename || file.original_name || "File preview";

  const effectiveMimeType =
    mimeType || file.mime_type;

  const metadata: FileMetadata = {
    name: displayFilename,
    mimeType: effectiveMimeType,
    extension: file.extension,
  };

  const category = getFileCategory(metadata);

  /*
  |--------------------------------------------------------------------------
  | Action States
  |--------------------------------------------------------------------------
  */

  const downloading = isDownloading(fileId);

  const opening = isOpening(fileId);

  /*
  |--------------------------------------------------------------------------
  | Handlers
  |--------------------------------------------------------------------------
  */

  const handleDownload = async () => {
    if (downloading) return;

    await downloadFile(file);
  };

  const handleOpen = async () => {
    if (opening) return;

    await openFile(file);
  };

  const handleRetry = () => {
    if (loading) return;

    reload();
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div
      className={`flex h-full min-h-[400px] flex-col overflow-hidden rounded-xl border bg-background ${className}`}
    >
      {/* Toolbar */}

      {showToolbar && (
        <div className="flex min-h-14 items-center justify-between gap-3 border-b px-4 py-2">
          {/* File Information */}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {displayFilename}
            </p>

            <p className="text-xs text-muted-foreground">
              {category.toUpperCase()}
            </p>
          </div>

          {/* Actions */}

          <div className="flex shrink-0 items-center gap-1">
            {/* Download */}

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading || loading || !url}
              title="Download file"
              aria-label="Download file"
              className="rounded-md p-2 transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              {downloading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </button>

            {/* Open in New Tab */}

            <button
              type="button"
              onClick={handleOpen}
              disabled={opening || loading || !url}
              title="Open in new tab"
              aria-label="Open file in new tab"
              className="rounded-md p-2 transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              {opening ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <ExternalLink className="h-4 w-4" />
              )}
            </button>

            {/* Close */}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                title="Close preview"
                aria-label="Close preview"
                className="rounded-md p-2 transition-colors hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Preview Content */}

      <div className="min-h-0 flex-1">
        {/* Loading State */}

        {loading && (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-3">
            <LoaderCircle className="h-8 w-8 animate-spin text-primary" />

            <p className="text-sm text-muted-foreground">
              Loading file preview...
            </p>
          </div>
        )}

        {/* Error State */}

        {error && !loading && (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <RefreshCw className="h-6 w-6 text-destructive" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold">
                Unable to load this file
              </p>

              <p className="max-w-md text-xs text-muted-foreground">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRetry}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" />

              Try again
            </button>
          </div>
        )}

        {/* Successful Preview */}

        {url && !loading && !error && (
          <FileViewer
            url={url}
            file={metadata}
            className="h-full rounded-none"
            onDownload={handleDownload}
            onOpen={handleOpen}
          />
        )}

        {/* Empty State */}

        {!url && !loading && !error && (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="text-sm font-medium">
              No file available
            </p>

            <p className="text-xs text-muted-foreground">
              The file could not be identified.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FilePreview;
