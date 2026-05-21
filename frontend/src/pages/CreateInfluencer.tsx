import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { createInfluencer } from "../api/client";

const NICHES = [
  "Tech", "Food", "Travel", "Fitness", "Fashion", "Lifestyle", "Dance",
  "Beauty", "Gaming", "Education", "Finance", "Music",
];

const GENDERS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

const ORIGINS = [
  { value: "indian", label: "Indian" },
  { value: "american", label: "American" },
  { value: "african american", label: "African American" },
  { value: "east asian", label: "East Asian" },
  { value: "southeast asian", label: "Southeast Asian" },
  { value: "middle eastern", label: "Middle Eastern" },
  { value: "latin american", label: "Latin American" },
  { value: "european", label: "European" },
  { value: "african", label: "African" },
  { value: "mixed", label: "Mixed" },
];

const FREQUENCIES = [
  { value: "once_daily", label: "Once Daily" },
  { value: "twice_daily", label: "Twice Daily" },
  { value: "thrice_weekly", label: "3x per Week" },
  { value: "weekly", label: "Weekly" },
];
const PLATFORMS = ["instagram", "tiktok", "youtube"];

export default function CreateInfluencer() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    niche: "",
    gender: "female",
    origin: "indian",
    personality_traits: [] as string[],
    posting_frequency: "once_daily",
    bio: "",
    target_platforms: ["instagram"],
  });
  const [traitInput, setTraitInput] = useState("");

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const addTrait = () => {
    const t = traitInput.trim();
    if (t && !form.personality_traits.includes(t)) {
      set("personality_traits", [...form.personality_traits, t]);
      setTraitInput("");
    }
  };

  const removeTrait = (t: string) =>
    set("personality_traits", form.personality_traits.filter((x) => x !== t));

  const togglePlatform = (p: string) => {
    const has = form.target_platforms.includes(p);
    set("target_platforms", has ? form.target_platforms.filter((x) => x !== p) : [...form.target_platforms, p]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.niche) return;
    setSaving(true);
    try {
      const inf = await createInfluencer(form);
      navigate(`/influencers/${inf.id}`);
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Create AI Influencer</h1>
          <p className="text-sm text-gray-400">Define your influencer's identity and personality</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-2">Influencer Name</label>
          <input className={inputCls} placeholder="e.g. TechWithSara" value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium mb-2">Gender</label>
          <div className="flex flex-wrap gap-2">
            {GENDERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => set("gender", value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.gender === value
                    ? "bg-brand-600 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Origin */}
        <div>
          <label className="block text-sm font-medium mb-2">Origin / Ethnicity</label>
          <div className="flex flex-wrap gap-2">
            {ORIGINS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => set("origin", value)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  form.origin === value
                    ? "bg-brand-600 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Niche */}
        <div>
          <label className="block text-sm font-medium mb-2">Niche / Genre</label>
          <div className="flex flex-wrap gap-2">
            {NICHES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => set("niche", n.toLowerCase())}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  form.niche === n.toLowerCase()
                    ? "bg-brand-600 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Personality Traits */}
        <div>
          <label className="block text-sm font-medium mb-2">Personality Traits</label>
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="e.g. witty, sarcastic, inspiring"
              value={traitInput}
              onChange={(e) => setTraitInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTrait())}
            />
            <button type="button" onClick={addTrait} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition-colors">
              Add
            </button>
          </div>
          {form.personality_traits.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {form.personality_traits.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-600/20 text-brand-300 text-sm">
                  {t}
                  <button type="button" onClick={() => removeTrait(t)} className="ml-1 hover:text-red-400">&times;</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Posting Frequency */}
        <div>
          <label className="block text-sm font-medium mb-2">Posting Frequency</label>
          <div className="flex flex-wrap gap-2">
            {FREQUENCIES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => set("posting_frequency", value)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  form.posting_frequency === value ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Target Platforms */}
        <div>
          <label className="block text-sm font-medium mb-2">Target Platforms</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => togglePlatform(p)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                  form.target_platforms.includes(p) ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium mb-2">Bio (optional)</label>
          <textarea
            className={`${inputCls} min-h-[80px] resize-none`}
            placeholder="Short bio for the influencer persona..."
            value={form.bio}
            onChange={(e) => set("bio", e.target.value)}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={saving || !form.name || !form.niche}
          className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-semibold transition-colors"
        >
          {saving ? "Creating..." : "Create Influencer"}
        </button>
      </form>
    </div>
  );
}
