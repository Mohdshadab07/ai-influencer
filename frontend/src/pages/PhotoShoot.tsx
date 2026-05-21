import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Upload, Sparkles, Download, Loader2 } from "lucide-react";

const STYLES = [
  { id: "portrait", label: "Studio Portrait", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop" },
  { id: "fashion", label: "Fashion Editorial", img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=200&h=200&fit=crop" },
  { id: "cinematic", label: "Cinematic", img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=200&h=200&fit=crop" },
  { id: "casual", label: "Casual", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop" },
  { id: "corporate", label: "Corporate", img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop" },
  { id: "artistic", label: "Artistic", img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop" },
];

const GENDERS = ["Female", "Male"];
const ORIGINS = ["Indian", "American", "African American", "East Asian", "European", "African", "Latin American", "Mixed"];

export default function PhotoShoot() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("portrait");
  const [gender, setGender] = useState("Female");
  const [origin, setOrigin] = useState("Indian");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setResult(null);
    try {
      const res = await fetch("/api/studio/photoshoot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, gender, origin }),
      });
      const data = await res.json();
      if (data.image_url) setResult(data.image_url);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-pink-600 flex items-center justify-center">
          <Camera className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI PhotoShoot</h1>
          <p className="text-sm text-gray-400">Create ultra-realistic studio-grade portraits</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <div className="space-y-6">
          {/* Upload Reference */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Reference Image (Optional)</h3>
            <label className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-white/10 hover:border-brand-500/30 cursor-pointer transition-all group">
              {uploadedImage ? (
                <img src={uploadedImage} alt="Uploaded" className="h-full w-full object-contain rounded-xl" />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-500 mb-2 group-hover:text-brand-400 transition-colors" />
                  <span className="text-sm text-gray-500 group-hover:text-gray-400">Drop an image or click to upload</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </label>
          </div>

          {/* Prompt */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Describe your photoshoot</h3>
            <textarea
              className="input-dark min-h-[100px] resize-none"
              placeholder="e.g. A confident woman in a modern studio, wearing elegant black dress, soft dramatic lighting, cinematic portrait..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {/* Gender & Origin */}
          <div className="glass-card p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Gender</h3>
              <div className="flex gap-2">
                {GENDERS.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      gender === g ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-2">Ethnicity</h3>
              <div className="flex flex-wrap gap-2">
                {ORIGINS.map((o) => (
                  <button
                    key={o}
                    onClick={() => setOrigin(o)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      origin === o ? "bg-brand-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Style Picker */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Style</h3>
            <div className="grid grid-cols-3 gap-3">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`relative rounded-xl overflow-hidden aspect-square group ${
                    style === s.id ? "ring-2 ring-brand-500" : "ring-1 ring-white/10"
                  }`}
                >
                  <img src={s.img} alt={s.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-black/40 flex items-end p-2">
                    <span className="text-[11px] font-semibold">{s.label}</span>
                  </div>
                  {style === s.id && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={generating || !prompt.trim()}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-pink-600 hover:from-brand-500 hover:to-pink-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate PhotoShoot
              </>
            )}
          </button>
        </div>

        {/* Right: Preview */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Preview</h3>
          <div className="aspect-square rounded-xl overflow-hidden bg-surface-300 flex items-center justify-center relative">
            {result ? (
              <>
                <img src={result} alt="Generated" className="w-full h-full object-cover" />
                <div className="absolute bottom-4 right-4 flex gap-2">
                  <a
                    href={result}
                    download
                    className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-all"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </>
            ) : generating ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                <p className="text-sm text-gray-400">Creating your photoshoot...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-600">
                <Camera className="w-16 h-16" />
                <p className="text-sm">Your AI photoshoot will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
