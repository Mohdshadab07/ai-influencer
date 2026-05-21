import { useEffect, useState } from "react";
import { listContent, listInfluencers } from "../api/client";
import type { Content, Influencer } from "../types";
import StatusBadge from "../components/StatusBadge";
import PipelineProgress from "../components/PipelineProgress";
import { Clapperboard, Filter } from "lucide-react";

export default function ContentFeed() {
  const [contents, setContents] = useState<Content[]>([]);
  const [influencers, setInfluencers] = useState<Record<string, Influencer>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    Promise.all([
      listContent({ limit: 50, status: statusFilter || undefined }),
      listInfluencers(),
    ]).then(([cnt, infs]) => {
      setContents(cnt);
      const map: Record<string, Influencer> = {};
      infs.forEach((i) => (map[i.id] = i));
      setInfluencers(map);
    }).finally(() => setLoading(false));
  }, [statusFilter]);

  const statuses = ["", "pending", "ready", "published", "failed"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Feed</h1>
          <p className="text-gray-400 mt-1">All generated content across your influencers</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-500" />
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => { setLoading(true); setStatusFilter(s); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              statusFilter === s ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : contents.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <Clapperboard className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <h3 className="text-lg font-semibold">No content found</h3>
          <p className="text-gray-400 mt-1">Generate content from an influencer's profile page</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contents.map((c) => {
            const inf = influencers[c.influencer_id];
            const completed = c.pipeline_log?.steps?.map((s) => s.step) ?? [];
            const currentStep = c.pipeline_log?.current_step;

            return (
              <div key={c.id} className="glass rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {inf && (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {inf.name[0]}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{inf?.name ?? "Unknown"}</span>
                        <span className="text-xs text-gray-500 capitalize">{inf?.niche}</span>
                      </div>
                      <p className="text-sm text-gray-300 mt-0.5">{c.topic || "Generating..."}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 capitalize">{c.platform}</span>
                    <StatusBadge status={c.status} />
                  </div>
                </div>

                {c.caption && <p className="text-sm text-gray-400">{c.caption}</p>}
                {c.hashtags && c.hashtags.length > 0 && (
                  <p className="text-xs text-brand-400">{c.hashtags.join(" ")}</p>
                )}

                <PipelineProgress completedSteps={completed} currentStep={currentStep} failed={c.status === "failed"} />

                <p className="text-xs text-gray-600">{new Date(c.created_at).toLocaleString()}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
