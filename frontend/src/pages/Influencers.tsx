import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { listInfluencers, deleteInfluencer } from "../api/client";
import type { Influencer } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function Influencers() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listInfluencers().then(setInfluencers).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete influencer "${name}"? This will also delete all their content.`)) return;
    await deleteInfluencer(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Influencers</h1>
          <p className="text-gray-400 mt-1">Manage your AI influencer profiles</p>
        </div>
        <Link
          to="/influencers/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : influencers.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-600/20 flex items-center justify-center">
            <Plus className="w-8 h-8 text-brand-400" />
          </div>
          <h3 className="text-lg font-semibold">No influencers yet</h3>
          <p className="text-gray-400 mt-1 mb-6">Create your first AI influencer to get started</p>
          <Link
            to="/influencers/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Influencer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {influencers.map((inf) => (
            <div key={inf.id} className="glass rounded-2xl overflow-hidden group">
              <Link to={`/influencers/${inf.id}`} className="block p-6">
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-xl font-bold flex-shrink-0">
                    {inf.name[0]}
                  </div>
                  <StatusBadge status={inf.status} />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{inf.name}</h3>
                <p className="text-sm text-gray-400 capitalize mt-0.5">{inf.gender} &middot; {inf.origin} &middot; {inf.niche}</p>
                {inf.personality_traits.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {inf.personality_traits.slice(0, 3).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 text-xs text-gray-400">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-3 mt-4 text-xs text-gray-500">
                  <span className="capitalize">{inf.posting_frequency.replace(/_/g, " ")}</span>
                </div>
              </Link>
              <div className="px-6 py-3 border-t border-white/5 flex justify-end">
                <button
                  onClick={() => handleDelete(inf.id, inf.name)}
                  className="text-gray-500 hover:text-red-400 transition-colors p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
