
"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  fetchFile,
  type FileReference,
} from "@/services/files/file.service";

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

type FileOperation = "open" | "download";

type OperationKey = string;

type UseFileActionsOptions = {
  onError?: (
    error: unknown,
    file: FileReference,
  ) => void;
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function getFileId(file: FileReference): string {
  return file.uuid || file.id;
}

function getOperationKey(
  fileId: string,
  operation: FileOperation,
): OperationKey {
  return `${fileId}:${operation}`;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

/*
|--------------------------------------------------------------------------
| Open File Blob URL Registry
|--------------------------------------------------------------------------
|
| Keep opened document URLs alive while the application page is alive.
| Revoke them when the page is unloaded.
|
*/

const openedBlobUrls = new Set<string>();

let pageHideListenerRegistered = false;

function registerOpenedBlobUrl(url: string): void {
  openedBlobUrls.add(url);

  if (
    typeof window === "undefined" ||
    pageHideListenerRegistered
  ) {
    return;
  }

  window.addEventListener(
    "pagehide",
    () => {
      openedBlobUrls.forEach((blobUrl) => {
        URL.revokeObjectURL(blobUrl);
      });

      openedBlobUrls.clear();
      pageHideListenerRegistered = false;
    },
    { once: true },
  );

  pageHideListenerRegistered = true;
}

/*
|--------------------------------------------------------------------------
| Download Helper
|--------------------------------------------------------------------------
*/

function triggerDownload(
  blob: Blob,
  filename: string,
): void {
  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.display = "none";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  // Delay revocation so the browser can begin consuming the Blob.
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 60_000);
}

/*
|--------------------------------------------------------------------------
| Hook
|--------------------------------------------------------------------------
*/

export function useFileActions(
  options: UseFileActionsOptions = {},
) {
  const [activeOperations, setActiveOperations] =
    useState<Set<OperationKey>>(() => new Set());

  /*
  |--------------------------------------------------------------------------
  | Operation State Helpers
  |--------------------------------------------------------------------------
  */

  const startOperation = useCallback(
    (key: OperationKey) => {
      setActiveOperations((previous) => {
        const next = new Set(previous);
        next.add(key);
        return next;
      });
    },
    [],
  );

  const finishOperation = useCallback(
    (key: OperationKey) => {
      setActiveOperations((previous) => {
        const next = new Set(previous);
        next.delete(key);
        return next;
      });
    },
    [],
  );

  /*
  |--------------------------------------------------------------------------
  | Error Handling
  |--------------------------------------------------------------------------
  */

  const handleError = useCallback(
    (
      error: unknown,
      file: FileReference,
      fallback: string,
    ) => {
      console.error(fallback, error);

      options.onError?.(error, file);

      toast.error(getErrorMessage(error));
    },
    [options],
  );

  /*
  |--------------------------------------------------------------------------
  | Open File
  |--------------------------------------------------------------------------
  */

  const openFile = useCallback(
    async (file: FileReference): Promise<void> => {
      const fileId = getFileId(file);

      if (!fileId) {
        toast.error("File reference is missing.");
        return;
      }

      const operationKey = getOperationKey(
        fileId,
        "open",
      );

      /*
      |--------------------------------------------------------------------------
      | Open Window Immediately
      |--------------------------------------------------------------------------
      |
      | This must happen before awaiting the API request.
      | Otherwise, browsers may block the popup.
      |
      */

      const newTab = window.open(
        "about:blank",
        "_blank",
      );

      if (!newTab) {
        const error = new Error(
          "The browser blocked the new tab. Please allow pop-ups for this site.",
        );

        handleError(
          error,
          file,
          "Unable to open file:",
        );

        return;
      }

      newTab.opener = null;

      startOperation(operationKey);

      try {
        /*
        |--------------------------------------------------------------------------
        | Public File
        |--------------------------------------------------------------------------
        |
        | Open public URLs directly. This avoids unnecessary
        | downloading and avoids cross-origin Blob restrictions.
        |
        */

        if (file.url) {
          newTab.location.replace(file.url);
          return;
        }

        /*
        |--------------------------------------------------------------------------
        | Private File
        |--------------------------------------------------------------------------
        */

        newTab.document.title = "Loading file";

        newTab.document.body.innerHTML =
          "<p style='font-family:sans-serif;padding:24px'>Loading file...</p>";

        const result = await fetchFile(file);

        const objectUrl = URL.createObjectURL(
          result.blob,
        );

        registerOpenedBlobUrl(objectUrl);

        newTab.location.replace(objectUrl);
      } catch (error) {
        if (!newTab.closed) {
          newTab.close();
        }

        handleError(
          error,
          file,
          "Failed to open file:",
        );
      } finally {
        finishOperation(operationKey);
      }
    },
    [
      finishOperation,
      handleError,
      startOperation,
    ],
  );

  /*
  |--------------------------------------------------------------------------
  | Download File
  |--------------------------------------------------------------------------
  */

  const downloadFile = useCallback(
    async (file: FileReference): Promise<void> => {
      const fileId = getFileId(file);

      if (!fileId) {
        toast.error("File reference is missing.");
        return;
      }

      const operationKey = getOperationKey(
        fileId,
        "download",
      );

      startOperation(operationKey);

      try {
        const result = await fetchFile(file);

        triggerDownload(
          result.blob,
          result.filename,
        );

        toast.success("File download started.");
      } catch (error) {
        handleError(
          error,
          file,
          "Failed to download file:",
        );
      } finally {
        finishOperation(operationKey);
      }
    },
    [
      finishOperation,
      handleError,
      startOperation,
    ],
  );

  /*
  |--------------------------------------------------------------------------
  | Operation Status
  |--------------------------------------------------------------------------
  */

  const isOpening = useCallback(
    (fileId: string) =>
      activeOperations.has(
        getOperationKey(fileId, "open"),
      ),
    [activeOperations],
  );

  const isDownloading = useCallback(
    (fileId: string) =>
      activeOperations.has(
        getOperationKey(fileId, "download"),
      ),
    [activeOperations],
  );

  const isProcessing = useCallback(
    (fileId: string) =>
      isOpening(fileId) || isDownloading(fileId),
    [isOpening, isDownloading],
  );

  return {
    openFile,
    downloadFile,

    isOpening,
    isDownloading,
    isProcessing,

    isBusy: activeOperations.size > 0,
  };
}
