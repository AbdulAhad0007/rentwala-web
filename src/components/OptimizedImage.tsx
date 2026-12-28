'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

interface OptimizedImageProps extends Omit<ImageProps, 'onError' | 'onLoad'> {
  fallbackLabel?: string;
  telemetryBucket?: string;
}

export function OptimizedImage({
  fallbackLabel = 'Space image unavailable',
  telemetryBucket = 'static',
  className = '',
  alt,
  priority = false,
  quality = 80,
  ...props
}: OptimizedImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`flex h-full w-full items-center justify-center bg-surface-muted px-3 text-center text-xs font-semibold text-fg-subtle ${className}`}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && (
        <div
          aria-hidden
          className="absolute inset-0 animate-pulse bg-surface-muted"
        />
      )}
      <Image
        {...props}
        alt={alt}
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        quality={quality}
        className={`${className} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          void fetch('/api/telemetry/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ surface: 'web', status: 'error', bucket: telemetryBucket }),
            keepalive: true,
          }).catch(() => undefined);
        }}
      />
    </div>
  );
}
