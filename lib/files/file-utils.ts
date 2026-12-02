
import {
    getFileCategory,
    getFileExtension,
    normalizeMimeType,
  } from "@/types/file-types";
  
  import type { FileMetadata } from "@/types/file-types";
  
  /*
  |--------------------------------------------------------------------------
  | Filename
  |--------------------------------------------------------------------------
  */
  
  export function getSafeFilename(
    filename?: string | null,
    fallback = "download",
  ): string {
    const safeFallback = fallback.trim() || "download";
  
    const safe = (filename || safeFallback)
      // Remove filesystem-invalid filename characters.
      .replace(/[\\/:*?"<>|]/g, "_")
      // Remove control characters.
      .replace(/[\u0000-\u001F\u007F]/g, "")
      // Remove leading/trailing whitespace and trailing dots.
      .trim()
      .replace(/\.+$/, "");
  
    return safe || safeFallback;
  }
  
  /*
  |--------------------------------------------------------------------------
  | File Size
  |--------------------------------------------------------------------------
  */
  
  export function formatFileSize(
    bytes?: number | null,
  ): string {
    if (
      bytes === null ||
      bytes === undefined ||
      !Number.isFinite(bytes) ||
      bytes < 0
    ) {
      return "Unknown size";
    }
  
    if (bytes === 0) {
      return "0 Bytes";
    }
  
    const units = [
      "Bytes",
      "KB",
      "MB",
      "GB",
      "TB",
      "PB",
    ];
  
    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1,
    );
  
    const size = bytes / Math.pow(1024, index);
  
    return `${size.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
  }
  
  /*
  |--------------------------------------------------------------------------
  | File Extension
  |--------------------------------------------------------------------------
  */
  
  export function getFileLabel(
    file: FileMetadata,
  ): string {
    const extension =
      getFileExtension(file.name) ||
      file.extension
        ?.replace(/^\./, "")
        .trim()
        .toLowerCase();
  
    return extension
      ? extension.toUpperCase()
      : "FILE";
  }
  
  /*
  |--------------------------------------------------------------------------
  | MIME Label
  |--------------------------------------------------------------------------
  */
  
  export function getMimeLabel(
    mimeType?: string | null,
  ): string {
    const normalized = normalizeMimeType(mimeType);
  
    const labels: Record<string, string> = {
      "application/pdf": "PDF Document",
  
      "image/jpeg": "JPEG Image",
      "image/png": "PNG Image",
      "image/webp": "WebP Image",
      "image/gif": "GIF Image",
  
      "image/svg+xml": "SVG Image",
  
      "video/mp4": "MP4 Video",
      "video/webm": "WebM Video",
  
      "audio/mpeg": "MP3 Audio",
      "audio/wav": "WAV Audio",
      "audio/ogg": "OGG Audio",
  
      "application/vnd.android.package-archive":
        "Android Application",
  
      "application/zip": "ZIP Archive",
      "application/x-rar-compressed": "RAR Archive",
      "application/x-7z-compressed": "7Z Archive",
  
      "text/plain": "Text File",
      "text/csv": "CSV Spreadsheet",
  
      "application/msword": "Word Document",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        "Word Document",
  
      "application/vnd.ms-excel": "Excel Spreadsheet",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        "Excel Spreadsheet",
  
      "application/vnd.ms-powerpoint": "PowerPoint Presentation",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        "PowerPoint Presentation",
    };
  
    return labels[normalized] || "File";
  }
  
  /*
  |--------------------------------------------------------------------------
  | File Description
  |--------------------------------------------------------------------------
  */
  
  export function getFileDescription(
    file: FileMetadata,
  ): string {
    const category = getFileCategory(file);
  
    const descriptions: Record<string, string> = {
      image: "Image file",
      pdf: "PDF document",
      video: "Video file",
      audio: "Audio file",
      office: "Office document",
      archive: "Compressed archive",
      android: "Android application package",
      text: "Text document",
      unknown: "Unknown file type",
    };
  
    return descriptions[category] || "Unknown file type";
  }
  