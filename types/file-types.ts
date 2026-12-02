
/*
|--------------------------------------------------------------------------
| File Categories
|--------------------------------------------------------------------------
*/

export type FileCategory =
  | "image"
  | "pdf"
  | "video"
  | "audio"
  | "office"
  | "archive"
  | "android"
  | "text"
  | "unknown";

/*
|--------------------------------------------------------------------------
| File Actions
|--------------------------------------------------------------------------
*/

export type FileAction =
  | "preview"
  | "open"
  | "download";

/*
|--------------------------------------------------------------------------
| File Metadata
|--------------------------------------------------------------------------
*/

export type FileMetadata = {
  name?: string | null;
  mimeType?: string | null;
  extension?: string | null;
};

/*
|--------------------------------------------------------------------------
| MIME Type Definitions
|--------------------------------------------------------------------------
*/

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",
  "image/avif",
] as const;

const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
] as const;

const AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/aac",
  "audio/flac",
  "audio/mp4",
  "audio/x-m4a",
] as const;

const OFFICE_MIME_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.spreadsheet",
  "application/vnd.oasis.opendocument.presentation",
] as const;

const ARCHIVE_MIME_TYPES = [
  "application/zip",
  "application/x-zip-compressed",
  "application/x-rar-compressed",
  "application/vnd.rar",
  "application/x-7z-compressed",
  "application/gzip",
  "application/x-gzip",
  "application/x-tar",
] as const;

const ANDROID_MIME_TYPES = [
  "application/vnd.android.package-archive",
  "application/x-android-package-archive",
] as const;

const TEXT_MIME_TYPES = [
  "text/plain",
  "text/csv",
  "text/markdown",
  "text/x-markdown",
  "text/xml",
  "application/json",
  "application/xml",
  "application/x-ndjson",
] as const;

/*
|--------------------------------------------------------------------------
| Extension Definitions
|--------------------------------------------------------------------------
*/

const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "bmp",
  "avif",
] as const;

const VIDEO_EXTENSIONS = [
  "mp4",
  "webm",
  "mov",
  "ogg",
] as const;

const AUDIO_EXTENSIONS = [
  "mp3",
  "wav",
  "ogg",
  "aac",
  "flac",
  "m4a",
] as const;

const OFFICE_EXTENSIONS = [
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "odt",
  "ods",
  "odp",
] as const;

const ARCHIVE_EXTENSIONS = [
  "zip",
  "rar",
  "7z",
  "gz",
  "tar",
] as const;

const TEXT_EXTENSIONS = [
  "txt",
  "csv",
  "log",
  "json",
  "xml",
  "md",
] as const;

const ANDROID_EXTENSIONS = [
  "apk",
  "aab",
] as const;

/*
|--------------------------------------------------------------------------
| Normalization
|--------------------------------------------------------------------------
*/

/**
 * Normalize a MIME type.
 *
 * Example:
 * "Application/PDF; charset=utf-8" -> "application/pdf"
 */
export function normalizeMimeType(
  mimeType?: string | null,
): string {
  return (mimeType ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
}

/**
 * Normalize a file extension.
 *
 * Supports:
 * "PDF" -> "pdf"
 * ".PDF" -> "pdf"
 * filename fallback -> "pdf"
 */
export function normalizeExtension(
  extension?: string | null,
  filename?: string | null,
): string {
  const explicitExtension = extension?.trim();

  const rawExtension =
    explicitExtension ||
    getFileExtension(filename);

  return rawExtension
    .replace(/^\./, "")
    .trim()
    .toLowerCase();
}

/**
 * Extract a file extension from a filename.
 *
 * Hidden files without another extension return an empty string.
 *
 * Examples:
 * "invoice.pdf" -> "pdf"
 * "report.final.pdf" -> "pdf"
 * ".env" -> ""
 */
export function getFileExtension(
  filename?: string | null,
): string {
  if (!filename) {
    return "";
  }

  const cleanFilename = filename.trim();

  if (!cleanFilename) {
    return "";
  }

  const lastDotIndex = cleanFilename.lastIndexOf(".");

  if (
    lastDotIndex <= 0 ||
    lastDotIndex === cleanFilename.length - 1
  ) {
    return "";
  }

  return cleanFilename
    .slice(lastDotIndex + 1)
    .toLowerCase();
}

/*
|--------------------------------------------------------------------------
| File Category Detection
|--------------------------------------------------------------------------
*/

export function getFileCategory(
  file: FileMetadata,
): FileCategory {
  const mimeType = normalizeMimeType(file.mimeType);

  const extension = normalizeExtension(
    file.extension,
    file.name,
  );

  /*
  |--------------------------------------------------------------------------
  | SVG: Download Only
  |--------------------------------------------------------------------------
  |
  | SVG is intentionally excluded from image previews.
  | Rendering untrusted SVG can introduce script-related risks.
  |
  */

  if (
    mimeType === "image/svg+xml" ||
    extension === "svg"
  ) {
    return "unknown";
  }

  /*
  |--------------------------------------------------------------------------
  | Images
  |--------------------------------------------------------------------------
  */

  if (
    IMAGE_MIME_TYPES.includes(
      mimeType as (typeof IMAGE_MIME_TYPES)[number],
    ) ||
    IMAGE_EXTENSIONS.includes(
      extension as (typeof IMAGE_EXTENSIONS)[number],
    )
  ) {
    return "image";
  }

  /*
  |--------------------------------------------------------------------------
  | PDF
  |--------------------------------------------------------------------------
  */

  if (
    mimeType === "application/pdf" ||
    extension === "pdf"
  ) {
    return "pdf";
  }

  /*
  |--------------------------------------------------------------------------
  | Video
  |--------------------------------------------------------------------------
  */

  if (
    VIDEO_MIME_TYPES.includes(
      mimeType as (typeof VIDEO_MIME_TYPES)[number],
    ) ||
    VIDEO_EXTENSIONS.includes(
      extension as (typeof VIDEO_EXTENSIONS)[number],
    )
  ) {
    return "video";
  }

  /*
  |--------------------------------------------------------------------------
  | Audio
  |--------------------------------------------------------------------------
  */

  if (
    AUDIO_MIME_TYPES.includes(
      mimeType as (typeof AUDIO_MIME_TYPES)[number],
    ) ||
    AUDIO_EXTENSIONS.includes(
      extension as (typeof AUDIO_EXTENSIONS)[number],
    )
  ) {
    return "audio";
  }

  /*
  |--------------------------------------------------------------------------
  | Office Documents
  |--------------------------------------------------------------------------
  */

  if (
    OFFICE_MIME_TYPES.includes(
      mimeType as (typeof OFFICE_MIME_TYPES)[number],
    ) ||
    OFFICE_EXTENSIONS.includes(
      extension as (typeof OFFICE_EXTENSIONS)[number],
    )
  ) {
    return "office";
  }

  /*
  |--------------------------------------------------------------------------
  | Archives
  |--------------------------------------------------------------------------
  */

  if (
    ARCHIVE_MIME_TYPES.includes(
      mimeType as (typeof ARCHIVE_MIME_TYPES)[number],
    ) ||
    ARCHIVE_EXTENSIONS.includes(
      extension as (typeof ARCHIVE_EXTENSIONS)[number],
    )
  ) {
    return "archive";
  }

  /*
  |--------------------------------------------------------------------------
  | Android Packages
  |--------------------------------------------------------------------------
  */

  if (
    ANDROID_MIME_TYPES.includes(
      mimeType as (typeof ANDROID_MIME_TYPES)[number],
    ) ||
    ANDROID_EXTENSIONS.includes(
      extension as (typeof ANDROID_EXTENSIONS)[number],
    )
  ) {
    return "android";
  }

  /*
  |--------------------------------------------------------------------------
  | Supported Text Files
  |--------------------------------------------------------------------------
  |
  | Only explicitly supported text formats are previewable.
  | HTML and other potentially active formats are excluded.
  |
  */

  if (
    TEXT_MIME_TYPES.includes(
      mimeType as (typeof TEXT_MIME_TYPES)[number],
    ) ||
    TEXT_EXTENSIONS.includes(
      extension as (typeof TEXT_EXTENSIONS)[number],
    )
  ) {
    return "text";
  }

  return "unknown";
}

/*
|--------------------------------------------------------------------------
| Preview Support
|--------------------------------------------------------------------------
*/

export function canPreviewFile(
  file: FileMetadata,
): boolean {
  const category = getFileCategory(file);

  return (
    category === "image" ||
    category === "pdf" ||
    category === "video" ||
    category === "audio" ||
    category === "text"
  );
}

/*
|--------------------------------------------------------------------------
| Open Support
|--------------------------------------------------------------------------
*/

export function canOpenFile(
  file: FileMetadata,
): boolean {
  return getFileCategory(file) !== "unknown";
}

/*
|--------------------------------------------------------------------------
| Download Only
|--------------------------------------------------------------------------
*/

export function isDownloadOnlyFile(
  file: FileMetadata,
): boolean {
  return !canPreviewFile(file);
}

/*
|--------------------------------------------------------------------------
| Available Actions
|--------------------------------------------------------------------------
*/

export function getAvailableFileActions(
  file: FileMetadata,
): FileAction[] {
  const actions: FileAction[] = [];

  if (canPreviewFile(file)) {
    actions.push("preview");
  }

  if (canOpenFile(file)) {
    actions.push("open");
  }

  actions.push("download");

  return actions;
}
