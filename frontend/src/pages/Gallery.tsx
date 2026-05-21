import { useEffect, useState } from "react";
import { Image as ImageIcon, Video, X, Download, Heart } from "lucide-react";
import { listContent } from "../api/client";
import type { Content } from "../types";

export default function Gallery() {
  const [contents, setContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<Content | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");

  useEffect(() => {
    listContent({ status: "ready", limit: 50 })
      .then(setContents)
      .finally(() => setLoading(false));
  }, []);

  const filtered = contents.filter((c) => {
    if (filter === "all") return true;
    if (filter === "image") return c.post_image_url;
    return false;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gallery</h1>
          <p className="text-gray-400 mt-1">All your AI-generated content</p>
        </div>
        <div className="flex gap-2">
          {(["all", "image", "video"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                filter === f ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-20 text-center">
          <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-lg font-semibold">No content yet</h3>
          <p className="text-gray-400 mt-1">Start creating to see your gallery fill up</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="aspect-square rounded-xl overflow-hidden relative group cursor-pointer"
              onClick={() => setLightbox(c)}
            >
              {c.post_image_url ? (
                <img src={c.post_image_url} alt={c.topic || ""} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
              ) : (
                <div className="w-full h-full bg-surface-300 flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-gray-700" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-xs font-medium line-clamp-2">{c.topic}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setLightbox(null)}>
          <div className="glass-card max-w-lg w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {lightbox.post_image_url && (
              <img src={lightbox.post_image_url} alt={lightbox.topic || ""} className="w-full" />
            )}
            <div className="p-4 flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{lightbox.topic}</p>
                {lightbox.caption && <p className="text-xs text-gray-400 mt-1 line-clamp-3">{lightbox.caption}</p>}
                {lightbox.hashtags && (
                  <p className="text-xs text-brand-400 mt-2">{lightbox.hashtags.join(" ")}</p>
                )}
              </div>
              <div className="flex gap-2 ml-3">
                <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-400 transition-colors">
                  <Heart className="w-4 h-4" />
                </button>
                {lightbox.post_image_url && (
                  <a href={lightbox.post_image_url} download className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                    <Download className="w-4 h-4" />
                  </a>
                )}
                <button onClick={() => setLightbox(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
