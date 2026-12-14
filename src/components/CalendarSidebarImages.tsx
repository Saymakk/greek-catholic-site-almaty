"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { CalendarSidebarImageView } from "@/lib/data";
import { ImageLightboxOverlay } from "./ImageLightboxOverlay";

export function CalendarSidebarImages({
  lang,
  blocks,
}: {
  lang: Lang;
  blocks: CalendarSidebarImageView[];
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const urls = useMemo(() => blocks.map((b) => b.imageUrl), [blocks]);

  if (blocks.length === 0) return null;

  return (
    <>
      <div className="flex w-full flex-col gap-6">
        {blocks.map((block, index) => (
          <figure
            key={block.id}
            className="mx-auto w-full max-w-[min(300px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-parish-border bg-gradient-to-br from-parish-surface to-parish-accent-soft/40 shadow-sm"
          >
            {block.captionTop ? (
              <figcaption className="border-b border-parish-border/60 px-3 py-2 text-center text-xs font-medium leading-snug text-parish-muted sm:text-sm">
                {block.captionTop}
              </figcaption>
            ) : null}
            <button
              type="button"
              className="block w-full touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-parish-accent"
              onClick={() => setLightboxIndex(index)}
              aria-label={block.captionTop || block.captionBottom || undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={block.imageUrl}
                alt={block.captionTop || block.captionBottom || ""}
                className="mx-auto block h-auto w-full object-contain"
                loading="lazy"
              />
            </button>
            {block.captionBottom ? (
              <figcaption className="border-t border-parish-border/60 px-3 py-2 text-center text-xs font-medium leading-snug text-parish-muted sm:text-sm">
                {block.captionBottom}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
      <ImageLightboxOverlay
        lang={lang}
        images={urls}
        initialIndex={lightboxIndex ?? 0}
        open={lightboxIndex != null}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
