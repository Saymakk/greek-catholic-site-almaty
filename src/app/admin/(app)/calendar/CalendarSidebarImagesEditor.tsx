"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { CalendarSidebarImageBlock } from "@/lib/data";
import { adminCalendarScreenCopy } from "@/lib/admin-layout-i18n";
import { adminSharedImageCopy } from "@/lib/admin-shared-image-i18n";
import { saveCalendarSidebarImagesForm } from "../actions/calendar";
import { AdminModalSavingOverlay } from "@/components/AdminModalSavingOverlay";
import { CONTENT_ORDER } from "../books/book-locales";

type EditorBlock = CalendarSidebarImageBlock & {
  /** Локальный превью-файл до сохранения (object URL). */
  previewObjectUrl?: string;
};

function newBlockId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function emptyBlock(): EditorBlock {
  return { id: newBlockId(), image_url: "" };
}

export function CalendarSidebarImagesEditor({
  lang,
  initial,
}: {
  lang: Lang;
  initial: CalendarSidebarImageBlock[];
}) {
  const c = adminCalendarScreenCopy(lang);
  const imageCopy = adminSharedImageCopy(lang);
  const [blocks, setBlocks] = useState<EditorBlock[]>(() =>
    initial.length ? initial.map((b) => ({ ...b })) : [],
  );

  const blocksJson = useMemo(
    () =>
      JSON.stringify(
        blocks.map(({ previewObjectUrl: _p, ...rest }) => ({
          id: rest.id,
          image_url: rest.image_url.trim(),
          caption_top_ru: rest.caption_top_ru ?? "",
          caption_top_uk: rest.caption_top_uk ?? "",
          caption_top_kk: rest.caption_top_kk ?? "",
          caption_top_en: rest.caption_top_en ?? "",
          caption_bottom_ru: rest.caption_bottom_ru ?? "",
          caption_bottom_uk: rest.caption_bottom_uk ?? "",
          caption_bottom_kk: rest.caption_bottom_kk ?? "",
          caption_bottom_en: rest.caption_bottom_en ?? "",
        })),
      ),
    [blocks],
  );

  function patch(i: number, patchObj: Partial<EditorBlock>) {
    setBlocks((rows) => rows.map((row, j) => (j === i ? { ...row, ...patchObj } : row)));
  }

  function move(i: number, dir: -1 | 1) {
    setBlocks((rows) => {
      const j = i + dir;
      if (j < 0 || j >= rows.length) return rows;
      const next = [...rows];
      const tmp = next[i]!;
      next[i] = next[j]!;
      next[j] = tmp;
      return next;
    });
  }

  function remove(i: number) {
    setBlocks((rows) => {
      const row = rows[i];
      if (row?.previewObjectUrl) URL.revokeObjectURL(row.previewObjectUrl);
      return rows.filter((_, j) => j !== i);
    });
  }

  function onFileChange(i: number, file: File | null) {
    setBlocks((rows) =>
      rows.map((row, j) => {
        if (j !== i) return row;
        if (row.previewObjectUrl) URL.revokeObjectURL(row.previewObjectUrl);
        if (!file) return { ...row, previewObjectUrl: undefined };
        return { ...row, previewObjectUrl: URL.createObjectURL(file) };
      }),
    );
  }

  return (
    <section className="mt-10 rounded-xl border border-parish-border bg-parish-surface p-4 shadow-sm sm:p-5">
      <h2 className="font-display text-lg font-semibold text-parish-text">{c.sidebarImagesTitle}</h2>
      <p className="mt-1 max-w-2xl text-sm text-parish-muted">{c.sidebarImagesHint}</p>

      <form action={saveCalendarSidebarImagesForm} className="mt-4 space-y-4">
        <input type="hidden" name="blocks_json" value={blocksJson} readOnly />

        {blocks.length === 0 ? (
          <p className="text-sm text-parish-muted">{c.sidebarImagesEmpty}</p>
        ) : (
          <ul className="space-y-4">
            {blocks.map((block, i) => {
              const previewSrc = block.previewObjectUrl || block.image_url || "";
              return (
                <li
                  key={block.id}
                  className="rounded-lg border border-parish-border/80 bg-parish-bg/25 p-3 sm:p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-parish-muted">
                      #{i + 1}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                        className="rounded border border-parish-border px-2 py-1 text-xs font-medium text-parish-text disabled:opacity-40 hover:bg-parish-accent-soft"
                      >
                        {c.sidebarMoveUp}
                      </button>
                      <button
                        type="button"
                        disabled={i === blocks.length - 1}
                        onClick={() => move(i, 1)}
                        className="rounded border border-parish-border px-2 py-1 text-xs font-medium text-parish-text disabled:opacity-40 hover:bg-parish-accent-soft"
                      >
                        {c.sidebarMoveDown}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(i)}
                        className="rounded border border-parish-border px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        {c.sidebarImagesRemove}
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-[7.5rem_1fr]">
                    <div className="mx-auto h-28 w-28 overflow-hidden rounded-md border border-parish-border bg-parish-surface sm:mx-0">
                      {previewSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={previewSrc} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-2 text-center text-[10px] text-parish-muted">
                          —
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-2">
                      <label className="block text-xs text-parish-muted">
                        {c.sidebarImageFile}
                        <input
                          type="file"
                          name={`image_file_${block.id}`}
                          accept="image/*"
                          className="mt-1 block w-full text-sm text-parish-text"
                          onChange={(e) => onFileChange(i, e.target.files?.[0] ?? null)}
                        />
                      </label>
                      <label className="block text-xs text-parish-muted">
                        {c.sidebarImageUrl}
                        <input
                          type="url"
                          value={block.image_url}
                          onChange={(e) => patch(i, { image_url: e.target.value })}
                          placeholder={imageCopy.imageUrlPlaceholder}
                          className="mt-1 w-full rounded border border-parish-border px-2 py-1.5 text-sm text-parish-text"
                          autoComplete="off"
                        />
                      </label>
                      <p className="text-[11px] text-parish-muted">{imageCopy.fileWinsHint}</p>
                    </div>
                  </div>

                  <CaptionLangGrid
                    title={c.sidebarCaptionTop}
                    baseKey="caption_top"
                    block={block}
                    onChange={(key, value) => patch(i, { [key]: value })}
                  />
                  <CaptionLangGrid
                    title={c.sidebarCaptionBottom}
                    baseKey="caption_bottom"
                    block={block}
                    onChange={(key, value) => patch(i, { [key]: value })}
                  />
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBlocks((rows) => [...rows, emptyBlock()])}
            className="rounded-lg border border-parish-border bg-parish-surface px-3 py-2 text-sm font-medium text-parish-text shadow-sm hover:bg-parish-accent-soft"
          >
            {c.sidebarImagesAdd}
          </button>
          <button
            type="submit"
            className="rounded-lg bg-parish-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            {c.sidebarImagesSave}
          </button>
        </div>
        <AdminModalSavingOverlay />
      </form>
    </section>
  );
}

function CaptionLangGrid({
  title,
  baseKey,
  block,
  onChange,
}: {
  title: string;
  baseKey: "caption_top" | "caption_bottom";
  block: EditorBlock;
  onChange: (key: keyof CalendarSidebarImageBlock, value: string) => void;
}) {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-medium text-parish-muted">{title}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {CONTENT_ORDER.map((code) => {
          const key = `${baseKey}_${code}` as keyof CalendarSidebarImageBlock;
          const value = (block[key] as string | undefined) ?? "";
          return (
            <label key={key} className="block text-[11px] text-parish-muted">
              <span className="font-semibold uppercase text-parish-text/80">{code}</span>
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(key, e.target.value)}
                className="mt-1 w-full rounded border border-parish-border px-2 py-1.5 text-sm text-parish-text"
                autoComplete="off"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
