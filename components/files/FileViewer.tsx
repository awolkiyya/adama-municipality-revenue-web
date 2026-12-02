
"use client";

import {
  useState,
} from "react";

import {
  FileText,
  Download,
  ExternalLink,
  FileWarning,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";

import {
  getFileCategory,
  type FileMetadata,
} from "@/types/file-types";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

export type FileViewerProps = {
  url: string;

  file: FileMetadata & {
    size?: number | null;
  };

  className?: string;

  onDownload?: () => void;

  onOpen?: () => void;
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function formatFileSize(
  size?: number | null,
): string | null {
  if (
    size === undefined ||
    size === null ||
    !Number.isFinite(size) ||
    size < 0
  ) {
    return null;
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function FileViewer({
  url,
  file,
  className = "",
  onDownload,
  onOpen,
}: FileViewerProps) {
  const category = getFileCategory(file);

  const [mediaError, setMediaError] = useState(false);

  const fileSize = formatFileSize(file.size);

  const containerClassName = `
    flex
    h-full
    min-h-[300px]
    w-full
    items-center
    justify-center
    overflow-auto
    rounded-lg
    bg-muted/20
    ${className}
  `;

  /*
  |--------------------------------------------------------------------------
  | Image
  |--------------------------------------------------------------------------
  */

  if (category === "image") {
    return (
      <div className={containerClassName}>
        {mediaError ? (
          <MediaError
            message="Unable to display this image."
          />
        ) : (
          <img
            src={url}
            alt={file.name || "File preview"}
            loading="lazy"
            decoding="async"
            onError={() => setMediaError(true)}
            className="h-full max-h-full w-full object-contain"
          />
        )}
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PDF
  |--------------------------------------------------------------------------
  */

  if (category === "pdf") {
    return (
      <div className={containerClassName}>
        <iframe
          src={url}
          title={file.name || "PDF preview"}
          className="h-full min-h-[600px] w-full border-0 bg-background"
        />
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Video
  |--------------------------------------------------------------------------
  */

  if (category === "video") {
    return (
      <div className={containerClassName}>
        {mediaError ? (
          <MediaError
            message="Unable to play this video."
          />
        ) : (
          <video
            src={url}
            controls
            playsInline
            preload="metadata"
            onError={() => setMediaError(true)}
            className="max-h-full max-w-full"
          >
            Your browser does not support video playback.
          </video>
        )}
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Audio
  |--------------------------------------------------------------------------
  */

  if (category === "audio") {
    return (
      <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-5 rounded-lg bg-muted/20 p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <FileText className="h-8 w-8 text-primary" />
        </div>

        <div className="max-w-full text-center">
          <p className="truncate text-sm font-semibold">
            {file.name || "Audio file"}
          </p>

          {fileSize && (
            <p className="mt-1 text-xs text-muted-foreground">
              {fileSize}
            </p>
          )}
        </div>

        {mediaError ? (
          <MediaError
            message="Unable to play this audio file."
          />
        ) : (
          <audio
            src={url}
            controls
            preload="metadata"
            onError={() => setMediaError(true)}
            className="w-full max-w-lg"
          >
            Your browser does not support audio playback.
          </audio>
        )}
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Text
  |--------------------------------------------------------------------------
  */

  if (category === "text") {
    return (
      <TextFileViewer
        url={url}
        filename={file.name}
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Unsupported Preview
  |--------------------------------------------------------------------------
  */

  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-4 rounded-lg bg-muted/20 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <FileWarning className="h-8 w-8 text-muted-foreground" />
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold">
          Preview not available
        </h3>

        <p className="max-w-md text-sm text-muted-foreground">
          This file type cannot be previewed directly in your browser.
          Download the file to view it using a compatible application.
        </p>
      </div>

      {file.name && (
        <p className="max-w-full truncate text-sm font-medium">
          {file.name}
        </p>
      )}

      {fileSize && (
        <p className="text-xs text-muted-foreground">
          {fileSize}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
        )}

        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            <ExternalLink className="h-4 w-4" />
            Open
          </button>
        )}
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| Media Error
|--------------------------------------------------------------------------
*/

function MediaError({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
      <AlertCircle className="h-8 w-8 text-destructive" />

      <p className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| Text File Viewer
|--------------------------------------------------------------------------
*/

function TextFileViewer({
  url,
  filename,
}: {
  url: string;
  filename?: string | null;
}) {
  return (
    <div className="flex h-full min-h-[300px] w-full flex-col overflow-hidden rounded-lg border bg-background">
      <div className="flex min-h-10 items-center gap-2 border-b px-3">
        <FileText className="h-4 w-4 text-muted-foreground" />

        <span className="truncate text-xs font-medium text-muted-foreground">
          {filename || "Text file"}
        </span>
      </div>

      <iframe
        src={url}
        title={filename || "Text file preview"}
        sandbox=""
        referrerPolicy="no-referrer"
        className="min-h-[600px] w-full flex-1 border-0 bg-background"
      />
    </div>
  );
}

export default FileViewer;
