
"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import {
  ImageOff,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { usePrivateFile } from "@/hooks/files/use-private-file";
import type { FileReference } from "@/services/files/file.service";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type PrivateImageProps = {
  file: FileReference | null | undefined;
  alt: string;
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
  loadingClassName?: string;
  fallback?: React.ReactNode;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: ImageProps["sizes"];
  priority?: boolean;
  onLoad?: () => void;
  onError?: () => void;
};

/*
|--------------------------------------------------------------------------
| Image Error State
|--------------------------------------------------------------------------
*/

type ImageErrorState = {
  url: string | null;
  failed: boolean;
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export function PrivateImage({
  file,
  alt,
  className = "",
  imageClassName = "",
  fallbackClassName = "",
  loadingClassName = "",
  fallback,
  width,
  height,
  fill = false,
  sizes,
  priority = false,
  onLoad,
  onError,
}: PrivateImageProps) {
  const [imageErrorState, setImageErrorState] =
    useState<ImageErrorState>({
      url: null,
      failed: false,
    });

  const {
    url,
    loading,
    error,
    reload,
  } = usePrivateFile(file, {
    enabled: Boolean(file),
  });

  /*
  |--------------------------------------------------------------------------
  | Current Image Error
  |--------------------------------------------------------------------------
  |
  | Associate the error with its URL.
  | When the URL changes, the old error is automatically ignored.
  | No effect or synchronous state reset is required.
  |
  |--------------------------------------------------------------------------
  */

  const imageError =
    Boolean(url) &&
    imageErrorState.url === url &&
    imageErrorState.failed;

  /*
  |--------------------------------------------------------------------------
  | Retry
  |--------------------------------------------------------------------------
  */

  const handleRetry = () => {
    setImageErrorState({
      url: null,
      failed: false,
    });

    reload();
  };

  /*
  |--------------------------------------------------------------------------
  | Image Load Success
  |--------------------------------------------------------------------------
  */

  const handleImageLoad = () => {
    if (url) {
      setImageErrorState({
        url,
        failed: false,
      });
    }

    onLoad?.();
  };

  /*
  |--------------------------------------------------------------------------
  | Image Load Failure
  |--------------------------------------------------------------------------
  */

  const handleImageError = () => {
    if (url) {
      setImageErrorState({
        url,
        failed: true,
      });
    }

    onError?.();
  };

  /*
  |--------------------------------------------------------------------------
  | Fallback Content
  |--------------------------------------------------------------------------
  */

  const fallbackContent = fallback ?? (
    <ImageOff
      className="h-6 w-6 text-muted-foreground"
      aria-hidden="true"
    />
  );

  /*
  |--------------------------------------------------------------------------
  | No File
  |--------------------------------------------------------------------------
  */

  if (!file) {
    return (
      <div
        className={`flex items-center justify-center ${fallbackClassName || className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackContent}
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Loading
  |--------------------------------------------------------------------------
  */

  if (loading || (!url && !error)) {
    return (
      <div
        className={`flex items-center justify-center ${loadingClassName || className}`}
        role="status"
        aria-label={`Loading ${alt}`}
      >
        <LoaderCircle
          className="h-6 w-6 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Fetch Error or Image Rendering Error
  |--------------------------------------------------------------------------
  */

  if (error || !url || imageError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 ${fallbackClassName || className}`}
        role="img"
        aria-label={`${alt} unavailable`}
      >
        {fallbackContent}

        {!fallback && (
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            aria-label={`Retry loading ${alt}`}
          >
            <RefreshCw
              className="h-3 w-3"
              aria-hidden="true"
            />
            Retry
          </button>
        )}
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Image
  |--------------------------------------------------------------------------
  |
  | Private files are fetched as Blob objects.
  | usePrivateFile creates a temporary Blob URL.
  |
  | unoptimized prevents Next.js from attempting to optimize
  | the temporary Blob URL.
  |
  |--------------------------------------------------------------------------
  */

  return (
    <div className={`relative ${className}`}>
      <Image
        unoptimized
        src={url}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        fill={fill}
        sizes={sizes}
        className={imageClassName}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </div>
  );
}

export default PrivateImage;
