import { videoEmbedUrl } from "@/lib/video";

export function VideoEmbed({ url, title }: { url: string | null | undefined; title: string }) {
  const src = videoEmbedUrl(url);
  if (!src) return null;
  return (
    <div className="relative aspect-video overflow-hidden border border-line bg-carbon">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
