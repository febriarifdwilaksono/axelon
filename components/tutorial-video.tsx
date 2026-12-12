export function TutorialVideo({ className = "" }: { className?: string }) {
  return (
    <div className={`card overflow-hidden ${className}`}>
      <video controls preload="metadata" playsInline poster="/video/tutorial-ebook.jpg" className="aspect-video w-full bg-black">
        <source src="/video/tutorial-ebook.mp4" type="video/mp4" />
      </video>
      <div className="p-4 text-sm">
        <b>Cara pakai Tim Ebook &amp; Modul</b>
        <span className="text-mute"> · dari sambung ke Claude sampai file PDF jadi</span>
      </div>
    </div>
  );
}
