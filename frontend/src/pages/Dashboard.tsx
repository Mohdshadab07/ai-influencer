import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Image as ImageIcon, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { listInfluencers, listContent } from "../api/client";
import type { Influencer, Content } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listInfluencers(), listContent({ limit: 10 })])
      .then(([inf, cnt]) => {
        setInfluencers(inf);
        setContent(cnt);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeCount = influencers.filter((i) => i.status === "active").length;
  const readyCount = content.filter((c) => c.status === "ready" || c.status === "published").length;
  const processingCount = content.filter(
    (c) => !["ready", "published", "failed", "pending"].includes(c.status)
  ).length;

  const stats = [
    { label: "Total Influencers", value: influencers.length, icon: Users, color: "text-brand-400" },
    { label: "Active", value: activeCount, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Posts Generated", value: readyCount, icon: ImageIcon, color: "text-violet-400" },
    { label: "In Pipeline", value: processingCount, icon: Clock, color: "text-cyan-400" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const recentPosts = content.filter((c) => c.status === "ready" || c.status === "published").slice(0, 6);
  const influencerMap = new Map(influencers.map((i) => [i.id, i]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-gray-400 mt-1">Overview of your AI influencer platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">{label}</span>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
        ))}
      </div>

      {/* Recent Posts Grid */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-semibold">Recent Posts</h2>
          <Link to="/content" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {recentPosts.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No posts yet. Create an influencer and run the pipeline!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
            {recentPosts.map((c) => {
              const inf = influencerMap.get(c.influencer_id);
              return (
                <Link
                  key={c.id}
                  to={`/influencers/${c.influencer_id}`}
                  className="group rounded-xl overflow-hidden bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="aspect-square relative overflow-hidden">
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
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 overflow-hidden flex-shrink-0">
                        {inf?.character_image_url ? (
                          <img src={inf.character_image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[8px] font-bold">
                            {inf?.name?.[0] || "?"}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-medium truncate">{inf?.name}</span>
                    </div>
                    <p className="text-xs text-gray-400 line-clamp-2">{c.topic}</p>
                    <p className="text-[10px] text-gray-600">{new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Influencers Quick View */}
      {influencers.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="font-semibold">Your Influencers</h2>
            <Link to="/influencers" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {influencers.slice(0, 6).map((inf) => (
              <Link
                key={inf.id}
                to={`/influencers/${inf.id}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-lg font-bold flex-shrink-0 overflow-hidden">
                  {inf.character_image_url ? (
                    <img src={inf.character_image_url} alt={inf.name} className="w-full h-full object-cover" />
                  ) : (
                    inf.name[0]
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate">{inf.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{inf.niche}</p>
                </div>
                <StatusBadge status={inf.status} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
