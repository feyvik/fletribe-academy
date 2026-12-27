import { useEffect, useState } from 'react';
import type { LessonMedia } from '../data/models';
import { Icon } from './Icon';
import { youtubeId } from '../lib/format';
import { MEDIA_BUCKET, supabase } from '../lib/supabase';

/** Short-lived link to a private file in the lesson-media bucket (only works for unlocked lessons). */
function useSignedUrl(path: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setUrl(null);
    setFailed(false);
    if (!path) return;
    supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(path, 60 * 60 * 4)
      .then(({ data, error }) => (error || !data ? setFailed(true) : setUrl(data.signedUrl)));
  }, [path]);
  return { url, failed };
}

/** A lesson's YouTube video, uploaded video or PDF, or a "coming soon" placeholder. */
export function MediaPlayer({ media }: { media?: LessonMedia }) {
  const filePath = media && media.kind !== 'youtube' ? media.url : null;
  const { url: fileUrl, failed } = useSignedUrl(filePath);

  if (!media) {
    return (
      <div className="grid aspect-video max-h-72 w-full place-items-center rounded-lg bg-sunk text-center">
        <div className="grid justify-items-center gap-2 text-muted">
          <Icon name="media" className="size-8" />
          <p className="m-0">Video coming soon</p>
        </div>
      </div>
    );
  }

  if (media.kind === 'youtube') {
    const id = youtubeId(media.url);
    return (
      <figure className="m-0">
        {media.title && <figcaption className="mb-2 font-semibold">{media.title}</figcaption>}
        {id ? (
          <YouTubeVideo id={id} title={media.title || 'Lesson video'} />
        ) : (
          <p className="rounded-lg border border-fri bg-fri-soft p-4 text-sm">
            This lesson's YouTube link can't be played. An admin needs to update it under Admin → Lesson media.
          </p>
        )}
      </figure>
    );
  }

  if (failed) {
    return <p className="rounded-lg bg-fri-soft p-4 text-sm font-semibold text-fri">This file couldn't be loaded. Refresh the page to try again.</p>;
  }
  // While the link is being made, a grey box of the same size holds the file's place so the page doesn't jump.
  const loading = <span role="status" className="sr-only">Loading…</span>;

  if (media.kind === 'video') {
    return (
      <figure className="m-0">
        {media.title && <figcaption className="mb-2 font-semibold">{media.title}</figcaption>}
        {fileUrl ? (
          <video className="aspect-video w-full rounded-lg bg-black" src={fileUrl} controls preload="metadata" playsInline
                 aria-label={media.title || 'Lesson video'} />
        ) : (
          <div className="aspect-video w-full animate-pulse rounded-lg bg-sunk">{loading}</div>
        )}
      </figure>
    );
  }

  return (
    <figure className="m-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <figcaption className="font-semibold">{media.title || 'Lesson PDF'}</figcaption>
        <div className="flex gap-2 text-sm font-semibold">
          <a href={fileUrl ?? undefined} target="_blank" rel="noopener" className="fle-btn fle-btn-secondary fle-btn-sm">
            Open in new tab <Icon name="external" className="size-4" />
          </a>
          <a href={fileUrl ? `${fileUrl}&download=` : undefined} className="fle-btn fle-btn-primary fle-btn-sm">Download</a>
        </div>
      </div>
      {fileUrl ? (
        <iframe loading="lazy" className="block h-[75vh] min-h-[420px] w-full rounded-lg border border-line bg-surface" src={`${fileUrl}#view=FitH`} title={media.title || 'Lesson PDF'} />
      ) : (
        <div className="h-[75vh] min-h-[420px] w-full animate-pulse rounded-lg bg-sunk">{loading}</div>
      )}
      <p className="mt-2 text-sm text-muted">If the PDF doesn't show on your phone, use "Open in new tab".</p>
    </figure>
  );
}

/**
 * Shows the video's thumbnail with a play button, and only loads YouTube's player (about 1 MB) when it's clicked.
 * Keeps lesson pages fast, especially on mobile data.
 */
function YouTubeVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
      {playing ? (
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 grid place-items-center"
                aria-label={`Play video: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fetchPriority="high" decoding="async"
               width={480} height={360} className="absolute inset-0 h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />
          <span className="relative grid size-16 place-items-center rounded-full bg-brand text-white transition-transform group-hover:scale-110 sm:size-20"
                aria-hidden="true">
            <svg viewBox="0 0 24 24" className="ml-1 size-8 fill-current sm:size-10"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
