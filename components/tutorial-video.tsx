// Video tutorial dari YouTube (youtube-nocookie, dimuat saat diputar).
export const YT_ID = "ZOaE7lYTr20";

export function TutorialVideo({ className = "" }: { className?: string }) {
  return (
    <div className={`card overflow-hidden ${className}`}>
      <div className="relative aspect-video w-full bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${YT_ID}?rel=0&modestbranding=1`}
          title="Cara pakai Tim Ebook & Modul Axelon"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <div className="p-4 text-sm">
        <b>Cara pakai Tim Ebook &amp; Modul</b>
        <span className="text-mute"> · dari sambung ke Claude sampai file PDF jadi</span>
      </div>
    </div>
  );
}
