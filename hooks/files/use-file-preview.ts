
"use client";

import { useMemo } from "react";

import {
  usePrivateFile,
} from "@/hooks/files/use-private-file";

import type {
  FileReference,
} from "@/services/files/file.service";

/*
|--------------------------------------------------------------------------
| Preview Types
|--------------------------------------------------------------------------
*/

export type FilePreviewType =
  | "image"
  | "pdf"
  | "video"
  | "audio"
  | "text"
  | "unsupported";

/*
|--------------------------------------------------------------------------
| Detect Preview Type
|--------------------------------------------------------------------------
*/

function detectPreviewType(
  mimeType?: string | null,
  filename?: string | null,
  extension?: string | null,
): FilePreviewType {
  const mime = (mimeType ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  const fileExtension = (
    extension ||
    filename?.split(".").pop() ||
    ""
  )
    .replace(/^\./, "")
    .toLowerCase();

  /*
  |--------------------------------------------------------------------------
  | Images
  |--------------------------------------------------------------------------
  */

  if (
    mime.startsWith("image/") &&
    mime !== "image/svg+xml"
  ) {
    return "image";
  }

  if (
    ["jpg", "jpeg", "png", "gif", "webp", "bmp", "avif"].includes(
      fileExtension,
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
    mime === "application/pdf" ||
    fileExtension === "pdf"
  ) {
    return "pdf";
  }

  /*
  |--------------------------------------------------------------------------
  | Video
  |--------------------------------------------------------------------------
  */

  if (
    mime.startsWith("video/") ||
    ["mp4", "webm", "mov", "ogg"].includes(fileExtension)
  ) {
    return "video";
  }

  /*
  |--------------------------------------------------------------------------
  | Audio
  |--------------------------------------------------------------------------
  */

  if (
    mime.startsWith("audio/") ||
    ["mp3", "wav", "ogg", "aac", "flac", "m4a"].includes(
      fileExtension,
    )
  ) {
    return "audio";
  }

  /*
  |--------------------------------------------------------------------------
  | Text
  |--------------------------------------------------------------------------
  */

  if (
    mime.startsWith("text/") ||
    [
      "txt",
      "csv",
      "log",
      "json",
      "xml",
      "md",
    ].includes(fileExtension)
  ) {
    return "text";
  }

  return "unsupported";
}

/*
|--------------------------------------------------------------------------
| Hook
|--------------------------------------------------------------------------
*/

export function useFilePreview(
  file?: FileReference | null,
) {
  const fileState = usePrivateFile(file);

  const previewType = useMemo(
    () =>
      detectPreviewType(
        fileState.mimeType ?? file?.mime_type,
        fileState.filename ?? file?.original_name,
        file?.extension,
      ),
    [
      fileState.mimeType,
      fileState.filename,
      file?.mime_type,
      file?.original_name,
      file?.extension,
    ],
  );

  const canPreview =
    Boolean(fileState.url) &&
    previewType !== "unsupported";

  return {
    ...fileState,

    previewType,

    canPreview,

    isImage: previewType === "image",
    isPdf: previewType === "pdf",
    isVideo: previewType === "video",
    isAudio: previewType === "audio",
    isText: previewType === "text",

    isUnsupported: previewType === "unsupported",
  };
}
