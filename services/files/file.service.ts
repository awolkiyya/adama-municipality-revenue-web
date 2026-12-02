import { api } from "@/lib/api";

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

export type FileReference = {
  id: string;
  uuid?: string | null;
  url?: string | null;
  original_name?: string | null;
  mime_type?: string | null;
  extension?: string | null;
  size?: number | null;
};

export type PrivateFileResponse = {
  blob: Blob;
  filename: string;
  mimeType: string;
};

/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
|
| Axios baseURL: /api
| Next.js rewrite: /api/:path* -> API_HOST/api/v1/:path*
|
| Final Laravel endpoint:
| /api/v1/private-file/{uuid}/url
|
*/

const PRIVATE_FILE_ENDPOINT = "/private-file";

/*
|--------------------------------------------------------------------------
| Filename helpers
|--------------------------------------------------------------------------
*/

function sanitizeFilename(filename: string): string {
  return (
    filename
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/[\r\n]/g, "")
      .trim() || "download"
  );
}

function getFilenameFromDisposition(
  disposition?: string,
): string | null {
  if (!disposition) return null;

  const utf8Match = disposition.match(
    /filename\*\s*=\s*UTF-8''([^;]+)/i,
  );

  if (utf8Match?.[1]) {
    try {
      return sanitizeFilename(
        decodeURIComponent(utf8Match[1].trim()),
      );
    } catch {
      // Fall through to regular filename.
    }
  }

  const quotedMatch = disposition.match(
    /filename\s*=\s*"([^"]+)"/i,
  );

  if (quotedMatch?.[1]) {
    return sanitizeFilename(quotedMatch[1]);
  }

  const plainMatch = disposition.match(
    /filename\s*=\s*([^;]+)/i,
  );

  if (plainMatch?.[1]) {
    return sanitizeFilename(plainMatch[1].trim());
  }

  return null;
}

function resolveFilename(
  file: FileReference,
  disposition?: string,
): string {
  return (
    getFilenameFromDisposition(disposition) ||
    (file.original_name
      ? sanitizeFilename(file.original_name)
      : null) ||
    `file-${file.uuid ?? file.id}`
  );
}

/*
|--------------------------------------------------------------------------
| File reference helpers
|--------------------------------------------------------------------------
*/

function getFileReference(file: FileReference): string {
  const reference = file.uuid || file.id;

  if (!reference) {
    throw new Error("File reference is missing.");
  }

  return encodeURIComponent(reference);
}

/*
|--------------------------------------------------------------------------
| Error handling
|--------------------------------------------------------------------------
*/

async function getBlobErrorMessage(
  blob: Blob,
  fallback: string,
): Promise<string> {
  try {
    const text = await blob.text();

    if (!text) return fallback;

    try {
      const parsed = JSON.parse(text) as {
        message?: string;
        error?: string;
        errors?: Record<string, string[]>;
      };

      if (parsed.message) return parsed.message;
      if (parsed.error) return parsed.error;

      if (parsed.errors) {
        const firstError = Object.values(parsed.errors)
          .flat()
          .find(Boolean);

        if (firstError) return firstError;
      }
    } catch {
      // Response is not JSON.
    }

    return text.length > 300 ? fallback : text;
  } catch {
    return fallback;
  }
}

async function parseFetchError(
  response: Response,
): Promise<string> {
  const blob = await response.blob();

  return getBlobErrorMessage(
    blob,
    `File request failed (${response.status}).`,
  );
}

/*
|--------------------------------------------------------------------------
| Blob validation
|--------------------------------------------------------------------------
*/

function isJsonResponse(blob: Blob): boolean {
  return (
    blob.type.includes("json") ||
    blob.type.includes("text/html")
  );
}

/*
|--------------------------------------------------------------------------
| Private file
|--------------------------------------------------------------------------
|
| Uses the authenticated Axios client.
| Authentication is handled by the existing Sanctum
| session-cookie configuration.
|
*/

export async function fetchPrivateFile(
  file: FileReference,
  signal?: AbortSignal,
): Promise<PrivateFileResponse> {
  const reference = getFileReference(file);

  const response = await api.get<Blob>(
    `${PRIVATE_FILE_ENDPOINT}/${reference}/url`,
    {
      responseType: "blob",
      signal,
      headers: {
        Accept: "application/octet-stream, application/json",
      },
    },
  );

  const blob = response.data;

  if (!(blob instanceof Blob)) {
    throw new Error("The server returned an invalid file.");
  }

  if (isJsonResponse(blob)) {
    throw new Error(
      await getBlobErrorMessage(
        blob,
        "Unable to retrieve the private file.",
      ),
    );
  }

  return {
    blob,
    filename: resolveFilename(
      file,
      response.headers["content-disposition"],
    ),
    mimeType:
      blob.type ||
      file.mime_type ||
      "application/octet-stream",
  };
}

/*
|--------------------------------------------------------------------------
| Public file
|--------------------------------------------------------------------------
|
| Absolute URLs are fetched directly without cross-origin
| authentication credentials.
|
| Relative URLs use the existing API client.
|
*/

export async function fetchPublicFile(
  url: string,
  signal?: AbortSignal,
): Promise<Blob> {
  if (!url?.trim()) {
    throw new Error("Public file URL is missing.");
  }

  let blob: Blob;

  if (/^https?:\/\//i.test(url)) {
    const response = await fetch(url, {
      method: "GET",
      credentials: "omit",
      signal,
    });

    if (!response.ok) {
      throw new Error(await parseFetchError(response));
    }

    blob = await response.blob();
  } else {
    if (
      url.startsWith("//") ||
      /^[a-z][a-z\d+.-]*:/i.test(url)
    ) {
      throw new Error("Invalid public file URL.");
    }

    const response = await api.get<Blob>(url, {
      responseType: "blob",
      signal,
    });

    blob = response.data;
  }

  if (!(blob instanceof Blob)) {
    throw new Error("The server returned an invalid file.");
  }

  if (isJsonResponse(blob)) {
    throw new Error(
      await getBlobErrorMessage(
        blob,
        "Unable to retrieve the public file.",
      ),
    );
  }

  return blob;
}

/*
|--------------------------------------------------------------------------
| Unified file fetching
|--------------------------------------------------------------------------
*/

export async function fetchFile(
  file: FileReference,
  signal?: AbortSignal,
): Promise<PrivateFileResponse> {
  if (file.url?.trim()) {
    const blob = await fetchPublicFile(file.url, signal);

    return {
      blob,
      filename: resolveFilename(file),
      mimeType:
        blob.type ||
        file.mime_type ||
        "application/octet-stream",
    };
  }

  return fetchPrivateFile(file, signal);
}
