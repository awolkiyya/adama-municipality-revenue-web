
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  fetchFile,
  type FileReference,
} from "@/services/files/file.service";

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

type PrivateFileState = {
  key: string | null;
  url: string | null;
  blob: Blob | null;
  filename: string | null;
  mimeType: string | null;
  loading: boolean;
  error: string | null;
};

type UsePrivateFileOptions = {
  enabled?: boolean;
};

const INITIAL_STATE: PrivateFileState = {
  key: null,
  url: null,
  blob: null,
  filename: null,
  mimeType: null,
  loading: false,
  error: null,
};

/*
|--------------------------------------------------------------------------
| Error Helper
|--------------------------------------------------------------------------
*/

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to load this file. Please try again.";
}

/*
|--------------------------------------------------------------------------
| Hook
|--------------------------------------------------------------------------
*/

export function usePrivateFile(
  file: FileReference | null | undefined,
  options: UsePrivateFileOptions = {},
) {
  const enabled = options.enabled ?? true;

  /*
  |--------------------------------------------------------------------------
  | Stable File Reference
  |--------------------------------------------------------------------------
  */

  const fileSnapshot = useMemo<FileReference | null>(() => {
    if (!file) {
      return null;
    }

    return {
      id: file.id,
      uuid: file.uuid,
      url: file.url,
      original_name: file.original_name,
      mime_type: file.mime_type,
      extension: file.extension,
      size: file.size,
    };
  }, [file]);

  /*
  |--------------------------------------------------------------------------
  | File Identity
  |--------------------------------------------------------------------------
  */

  const fileKey = useMemo(() => {
    if (!fileSnapshot) {
      return null;
    }

    const reference = fileSnapshot.uuid || fileSnapshot.id;

    if (!reference) {
      return null;
    }

    return [
      reference,
      fileSnapshot.url ?? "",
      fileSnapshot.original_name ?? "",
      fileSnapshot.mime_type ?? "",
      fileSnapshot.extension ?? "",
    ].join(":");
  }, [fileSnapshot]);

  /*
  |--------------------------------------------------------------------------
  | State
  |--------------------------------------------------------------------------
  */

  const [state, setState] =
    useState<PrivateFileState>(INITIAL_STATE);

  const [reloadVersion, setReloadVersion] = useState(0);

  /*
  |--------------------------------------------------------------------------
  | Load File
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!enabled || !fileSnapshot || !fileKey) {
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    const controller = new AbortController();

    const loadFile = async () => {
      try {
        const result = await fetchFile(
          fileSnapshot,
          controller.signal,
        );

        if (!active) {
          return;
        }

        objectUrl = URL.createObjectURL(result.blob);

        setState({
          key: fileKey,
          url: objectUrl,
          blob: result.blob,
          filename: result.filename,
          mimeType: result.mimeType,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (!active || controller.signal.aborted) {
          return;
        }

        setState({
          key: fileKey,
          url: null,
          blob: null,
          filename: null,
          mimeType: null,
          loading: false,
          error: getErrorMessage(error),
        });
      }
    };

    void loadFile();

    return () => {
      active = false;

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    };
  }, [
    enabled,
    fileSnapshot,
    fileKey,
    reloadVersion,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Reload
  |--------------------------------------------------------------------------
  */

  const reload = useCallback(() => {
    setReloadVersion((current) => current + 1);
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Current File State
  |--------------------------------------------------------------------------
  */

  const isCurrentFile =
    Boolean(fileKey) && state.key === fileKey;

  const isReady = enabled && Boolean(fileKey);

  const currentState = isCurrentFile
    ? state
    : INITIAL_STATE;

  return {
    url: isReady ? currentState.url : null,

    blob: isReady ? currentState.blob : null,

    filename: isReady ? currentState.filename : null,

    mimeType: isReady ? currentState.mimeType : null,

    loading:
      isReady &&
      (!isCurrentFile || currentState.loading),

    error: isReady ? currentState.error : null,

    reload,
  };
}
