import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Wand2, Upload, Download, Loader2, Film, ImageIcon } from "lucide-react";

const VFX_EFFECTS = [
  { id: "explosion", label: "Explosion", emoji: "\u{1F4A5}", desc: "Epic cinematic explosion behind subject" },
  { id: "lightning", label: "Lightning", emoji: "\u26A1", desc: "Dramatic lightning and energy effects" },
  { id: "fire", label: "Fire", emoji: "\u{1F525}", desc: "Realistic fire and flame effects" },
  { id: "portal", label: "Portal", emoji: "\u{1F300}", desc: "Sci-fi portal or dimensional rift" },
  { id: "smoke", label: "Smoke", emoji: "\u{1F4A8}", desc: "Atmospheric smoke and fog" },
  { id: "neon", label: "Neon Glow", emoji: "\u2728", desc: "Cyberpunk neon glow effects" },
  { id: "rain", label: "Rain", emoji: "\u{1F327}\uFE0F", desc: "Dramatic rain with volumetric lighting" },
  { id: "energy", label: "Energy Blast", emoji: "\u{1F4AB}", desc: "Superhero-style energy blast" },
  { id: "particles", label: "Particles", emoji: "\u{1F386}", desc: "Magical particle effects" },
  { id: "zombie", label: "Apocalypse", emoji: "\u{1F9DF}", desc: "Post-apocalyptic ruined environment" },
  { id: "space", label: "Space", emoji: "\u{1F680}", desc: "Deep space sci-fi background" },
  { id: "underwater", label: "Underwater", emoji: "\u{1F30A}", desc: "Deep ocean underwater scene" },
];

type VfxTemplate = { id: string; label: string; emoji: string; description: string };

export default function VFXStudio() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"still" | "video">("video");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [effect, setEffect] = useState("explosion");
  const [intensity, setIntensity] = useState(70);
  const [customPrompt, setCustomPrompt] = useState("");
  const [durationSec, setDurationSec] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [templates, setTemplates] = useState<VfxTemplate[]>([]);
  const [templateId, setTemplateId] = useState("dinosaur_chase");

  useEffect(() => {
    fetch("/api/studio/vfx-templates")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.templates)) setTemplates(data.templates);
      })
      .catch(() => {
        setTemplates([]);
      });
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setResultImage(null);
    setResultVideo(null);
    try {
      const formData = new FormData();
      if (!imageFile) return;
      formData.append("image", imageFile);
      formData.append("intensity", String(intensity));
      if (customPrompt) formData.append("custom_prompt", customPrompt);

      if (mode === "still") {
        formData.append("effect", effect);
        const res = await fetch("/api/studio/vfx", { method: "POST", body: formData });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || res.statusText || "VFX failed");
        if (data.image_url) setResultImage(data.image_url);
      } else {
        formData.append("template_id", templateId);
        formData.append("duration_sec", String(durationSec));
        const res = await fetch("/api/studio/vfx-video", { method: "POST", body: formData });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || res.statusText || "VFX video failed");
        if (data.video_url) setResultVideo(data.video_url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setGenerating(false);
    }
  };

  const resultActive = mode === "still" ? resultImage : resultVideo;

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
          <Wand2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">VFX Studio</h1>
          <p className="text-sm text-gray-400">
            Still VFX overlays or cinematic vertical videos from one reference photo
          </p>
        </div>
      </div>

      <div className="flex gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] w-fit">
        <button
          type="button"
          onClick={() => setMode("video")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === "video" ? "bg-orange-600 text-white shadow-lg" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Film className="w-4 h-4" />
          Cinematic video
        </button>
        <button
          type="button"
          onClick={() => setMode("still")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === "still" ? "bg-orange-600 text-white shadow-lg" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Still image
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Your photo</h3>
            <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-white/10 hover:border-orange-500/30 cursor-pointer transition-all group overflow-hidden">
              {imagePreview ? (
                <img src={imagePreview} alt="Source" className="h-full w-full object-contain" />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-500 mb-2 group-hover:text-orange-400 transition-colors" />
                  <span className="text-sm text-gray-500">Upload portrait or full-body</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>

          {mode === "video" ? (
            <>
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold mb-3">Template</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplateId(t.id)}
                      className={`p-3 rounded-xl text-left transition-all ${
                        templateId === t.id
                          ? "bg-orange-600/20 border border-orange-500/40 ring-1 ring-orange-500/20"
                          : "bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="text-lg">{t.emoji}</span>
                      <p className="text-xs font-medium mt-1 leading-tight">{t.label}</p>
                    </button>
                  ))}
                </div>
                {templates.length === 0 && (
                  <p className="text-xs text-gray-500 mt-2">Loading templates… If this persists, refresh the page.</p>
                )}
              </div>
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">Clip length</h3>
                  <span className="text-sm text-orange-400 font-medium">{durationSec}s</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={12}
                  step={1}
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
                <p className="text-[11px] text-gray-500 mt-2">
                  Motion is a cinematic zoom on the AI keyframe (full neural video requires heavier GPU queues).
                </p>
              </div>
            </>
          ) : (
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold mb-3">VFX effect</h3>
              <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto">
                {VFX_EFFECTS.map((fx) => (
                  <button
                    key={fx.id}
                    type="button"
                    onClick={() => setEffect(fx.id)}
                    className={`p-3 rounded-xl text-left transition-all ${
                      effect === fx.id
                        ? "bg-orange-600/20 border border-orange-500/40 ring-1 ring-orange-500/20"
                        : "bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="text-xl">{fx.emoji}</span>
                    <p className="text-xs font-medium mt-1">{fx.label}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Intensity</h3>
              <span className="text-sm text-orange-400 font-medium">{intensity}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Extra instructions (optional)</h3>
            <textarea
              className="input-dark min-h-[80px] resize-none"
              placeholder="e.g. wet hair, night scene, add lens flare…"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating || !imagePreview}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-600/20"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {mode === "video" ? "Rendering vertical video…" : "Applying VFX…"}
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                {mode === "video" ? "Generate vertical VFX video" : "Apply VFX (still)"}
              </>
            )}
          </button>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Result</h3>
          <div className="aspect-[9/16] max-h-[min(85vh,720px)] mx-auto rounded-xl overflow-hidden bg-surface-300 flex items-center justify-center relative">
            {mode === "video" && resultVideo ? (
              <>
                <video src={resultVideo} controls playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-4 right-4">
                  <a
                    href={resultVideo}
                    download
                    className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-all"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </>
            ) : mode === "still" && resultImage ? (
              <>
                <img src={resultImage} alt="VFX Result" className="w-full h-full object-cover" />
                <div className="absolute bottom-4 right-4">
                  <a
                    href={resultImage}
                    download
                    className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-all"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </>
            ) : generating ? (
              <div className="flex flex-col items-center gap-4 px-6 text-center">
                <div className="w-16 h-16 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
                <p className="text-sm text-gray-400">
                  {mode === "video"
                    ? "Building AI keyframe, then encoding 9:16 video (can take a minute)…"
                    : "Applying VFX…"}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-600 px-6 text-center">
                <Film className="w-16 h-16" />
                <p className="text-sm">Upload a photo and generate</p>
              </div>
            )}
          </div>

          {imagePreview && resultActive && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg overflow-hidden">
                <p className="text-[10px] font-semibold text-gray-500 mb-1">BEFORE</p>
                <img src={imagePreview} alt="Before" className="w-full aspect-[9/16] object-cover rounded-lg" />
              </div>
              <div className="rounded-lg overflow-hidden">
                <p className="text-[10px] font-semibold text-orange-400 mb-1">AFTER</p>
                {mode === "video" && resultVideo ? (
                  <video src={resultVideo} className="w-full aspect-[9/16] object-cover rounded-lg" muted />
                ) : (
                  <img src={resultImage!} alt="After" className="w-full aspect-[9/16] object-cover rounded-lg" />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
