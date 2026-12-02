
/*
|--------------------------------------------------------------------------
| Object URL Manager
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Create Blob URLs.
| - Track active URLs.
| - Revoke URLs safely.
| - Prevent duplicate cleanup.
|
|--------------------------------------------------------------------------
*/

const activeObjectUrls = new Set<string>();

/*
|--------------------------------------------------------------------------
| Create Object URL
|--------------------------------------------------------------------------
*/

export function createObjectUrl(blob: Blob): string {
  const url = URL.createObjectURL(blob);

  activeObjectUrls.add(url);

  return url;
}

/*
|--------------------------------------------------------------------------
| Revoke Object URL
|--------------------------------------------------------------------------
*/

export function revokeObjectUrl(
  url?: string | null,
): void {
  if (!url || !activeObjectUrls.has(url)) {
    return;
  }

  URL.revokeObjectURL(url);

  activeObjectUrls.delete(url);
}

/*
|--------------------------------------------------------------------------
| Revoke All Object URLs
|--------------------------------------------------------------------------
*/

export function revokeAllObjectUrls(): void {
  for (const url of activeObjectUrls) {
    URL.revokeObjectURL(url);
  }

  activeObjectUrls.clear();
}

/*
|--------------------------------------------------------------------------
| Active URL Count
|--------------------------------------------------------------------------
*/

export function getActiveObjectUrlCount(): number {
  return activeObjectUrls.size;
}
