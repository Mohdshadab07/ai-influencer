import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, Upload, RefreshCw, Image as ImageIcon, X } from "lucide-react";
import { getInfluencer, listContent, runPipeline, getPipelineStatus, uploadAvatar } from "../api/client";
import type { Influencer, Content } from "../types";
import StatusBadge from "../components/StatusBadge";
import PipelineProgress from "../components/PipelineProgress";

export default function InfluencerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [influencer, setInfluencer] = useState<Influencer | null>(null);
  const [contents, setContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [activeContentId, setActiveContentId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const [inf, cnt] = await Promise.all([
      getInfluencer(id),
      listContent({ influencer_id: id, limit: 20 }),
    ]);
    setInfluencer(inf);
    setContents(cnt);
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!activeContentId) return;
    const interval = setInterval(async () => {
      const c = await getPipelineStatus(activeContentId);
      setContents((prev) => prev.map((p) => (p.id === c.id ? c : p)));
      if (["ready", "published", "failed"].includes(c.status)) {
        setActiveContentId(null);
        setRunning(false);
        load();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [activeContentId, load]);

  const handleRunPipeline = async () => {
    if (!id) return;
    setRunning(true);
    const result = await runPipeline(id);
    setActiveContentId(result.content_id);
    await load();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    const updated = await uploadAvatar(id, file);
    setInfluencer(updated);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!influencer) {
    return <p className="text-center py-20 text-gray-400">Influencer not found</p>;
  }

  const readyPosts = contents.filter((c) => c.status === "ready" || c.status === "published");
  const activePosts = contents.filter((c) => !["ready", "published", "failed"].includes(c.status));

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/influencers")} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200">
        <ArrowLeft className="w-4 h-4" /> Back to Influencers
      </button>

      {/* Profile Card */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-start gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-3xl font-bold overflow-hidden ring-4 ring-brand-500/30">
              {influencer.character_image_url ? (
                <img src={influencer.character_image_url} alt={influencer.name} className="w-full h-full object-cover" />
              ) : (
                influencer.name[0]
              )}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <Upload className="w-5 h-5 text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{influencer.name}</h1>
              <StatusBadge status={influencer.status} />
            </div>
            <p className="text-gray-400 capitalize mt-1">
              {influencer.gender} &middot; {influencer.origin} &middot; {influencer.niche} influencer
            </p>
            {influencer.bio && <p className="text-sm text-gray-300 mt-2">{influencer.bio}</p>}

            <div className="flex flex-wrap gap-6 mt-4 text-sm">
              <div className="text-center">
                <p className="text-xl font-bold">{readyPosts.length}</p>
                <p className="text-gray-500 text-xs">Posts</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold capitalize">{influencer.posting_frequency.replace(/_/g, " ")}</p>
                <p className="text-gray-500 text-xs">Frequency</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold capitalize">{influencer.target_platforms.join(", ")}</p>
                <p className="text-gray-500 text-xs">Platforms</p>
              </div>
            </div>

            {influencer.personality_traits.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {influencer.personality_traits.map((t) => (
                  <span key={t} className="px-2.5 py-0.5 rounded-md bg-brand-600/15 text-brand-300 text-xs">{t}</span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleRunPipeline}
            disabled={running}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex-shrink-0"
          >
            {running ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {running ? "Running..." : "Generate Post"}
          </button>
        </div>
      </div>

      {/* Active Pipeline */}
      {activePosts.length > 0 && (
        <div className="glass rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Generating...</h3>
          {activePosts.map((c) => {
            const completed = c.pipeline_log?.steps?.map((s) => s.step) ?? [];
            const currentStep = c.pipeline_log?.current_step;
            return (
              <div key={c.id} className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium">{c.topic || "Generating topic..."}</p>
                </div>
                <PipelineProgress completedSteps={completed} currentStep={currentStep} failed={c.status === "failed"} />
              </div>
            );
          })}
        </div>
      )}

      {/* Post Image Grid */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="font-semibold">Posts ({readyPosts.length})</h2>
        </div>

        {readyPosts.length === 0 ? (
          <div className="px-6 py-16 text-center text-gray-500">
            <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No posts generated yet. Click "Generate Post" to create your first post.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-1 p-1">
            {readyPosts.map((c) => (
              <div
                key={c.id}
                className="relative aspect-square group cursor-pointer overflow-hidden rounded-lg"
                onClick={() => c.post_image_url && setLightbox(c.id)}
              >
                {c.post_image_url ? (
                  <img
                    src={c.post_image_url}
                    alt={c.topic || "Post"}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end">
                  <div className="p-3 opacity-0 group-hover:opacity-100 transition-opacity w-full">
                    <p className="text-white text-xs font-medium line-clamp-2">{c.topic}</p>
                    {c.hashtags && c.hashtags.length > 0 && (
                      <p className="text-brand-300 text-[10px] mt-1 line-clamp-1">{c.hashtags.slice(0, 3).join(" ")}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (() => {
        const post = readyPosts.find((c) => c.id === lightbox);
        if (!post) return null;
        return (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <div
              className="glass rounded-2xl max-w-lg w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-brand-500 to-violet-600 flex-shrink-0">
                  {influencer.character_image_url ? (
                    <img src={influencer.character_image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold">{influencer.name[0]}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{influencer.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{influencer.niche}</p>
                </div>
                <button onClick={() => setLightbox(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {post.post_image_url && (
                <img src={post.post_image_url} alt={post.topic || "Post"} className="w-full" />
              )}

              <div className="px-4 py-3 space-y-2">
                <p className="text-sm font-semibold">{post.topic}</p>
                {post.caption && <p className="text-sm text-gray-300">{post.caption}</p>}
                {post.hashtags && post.hashtags.length > 0 && (
                  <p className="text-xs text-brand-400">{post.hashtags.join(" ")}</p>
                )}
                <p className="text-xs text-gray-600 pt-1">
                  {new Date(post.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
