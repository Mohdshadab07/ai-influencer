import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Video, Upload, Sparkles, Download, Loader2, Mic, Image as ImageIcon, AlertCircle } from "lucide-react";

export default function LipSync() {
  const navigate = useNavigate();
  const [portraitPreview, setPortraitPreview] = useState<string | null>(null);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioName, setAudioName] = useState("");
  const [textInput, setTextInput] = useState("");
  const [inputMode, setInputMode] = useState<"upload" | "text">("text");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [progress, setProgress] = useState(0);

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPortraitFile(file);
      const reader = new FileReader();
      reader.onload = () => setPortraitPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioName(file.name);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setResult(null);
    setError(null);
    setProgress(0);
    setStatusMsg("Preparing audio...");

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p < 30) { setStatusMsg("Generating speech audio..."); return p + Math.random() * 8; }
        if (p < 60) { setStatusMsg("Connecting to lip sync AI..."); return p + Math.random() * 4; }
        if (p < 85) { setStatusMsg("Generating lip-synced video..."); return p + Math.random() * 2; }
        return Math.min(p + 0.5, 92);
      });
    }, 1500);

    try {
      const formData = new FormData();
      if (portraitFile) formData.append("portrait", portraitFile);
      if (inputMode === "upload" && audioFile) {
        formData.append("audio", audioFile);
      } else {
        formData.append("text", textInput);
      }

      const res = await fetch("/api/studio/lipsync", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Generation failed. Please try again.");
        return;
      }

      setProgress(100);
      setStatusMsg("Complete!");

      if (data.video_url) {
        setResult(data.video_url);
      } else {
        setError(data.message || "Video generation failed. The lip sync service may be busy — please try again in a minute.");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
      console.error(err);
    } finally {
      clearInterval(interval);
      setGenerating(false);
    }
  };

  const canGenerate = portraitPreview && (inputMode === "text" ? textInput.trim() : audioFile);

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
          <Video className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Lip Sync Video</h1>
          <p className="text-sm text-gray-400">Turn any portrait into a talking, lip-synced video</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <div className="space-y-5">
          {/* Portrait Upload */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-brand-400" />
              Portrait Image
            </h3>
            <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-white/10 hover:border-violet-500/30 cursor-pointer transition-all group overflow-hidden">
              {portraitPreview ? (
                <img src={portraitPreview} alt="Portrait" className="h-full w-full object-contain" />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-500 mb-2 group-hover:text-violet-400 transition-colors" />
                  <span className="text-sm text-gray-500">Upload a face / portrait image</span>
                  <span className="text-xs text-gray-600 mt-1">PNG, JPG — clear front-facing face works best</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handlePortraitUpload} />
            </label>
          </div>

          {/* Audio Input */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Mic className="w-4 h-4 text-brand-400" />
              Audio Input
            </h3>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setInputMode("text")}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  inputMode === "text" ? "bg-violet-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                Text to Speech
              </button>
              <button
                onClick={() => setInputMode("upload")}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  inputMode === "upload" ? "bg-violet-600 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                Upload Audio
              </button>
            </div>

            {inputMode === "text" ? (
              <textarea
                className="input-dark min-h-[120px] resize-none"
                placeholder="Type what you want the person to say..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
              />
            ) : (
              <label className="flex flex-col items-center justify-center h-28 rounded-xl border-2 border-dashed border-white/10 hover:border-violet-500/30 cursor-pointer transition-all group">
                {audioName ? (
                  <div className="flex items-center gap-2">
                    <Mic className="w-5 h-5 text-violet-400" />
                    <span className="text-sm text-gray-300">{audioName}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-gray-500 mb-1.5 group-hover:text-violet-400 transition-colors" />
                    <span className="text-sm text-gray-500">Upload audio (MP3, WAV)</span>
                  </>
                )}
                <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload} />
              </label>
            )}
          </div>

          {/* Info box */}
          <div className="glass-card p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-medium">How it works</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Upload a clear front-facing portrait. Type text or upload audio. Our AI generates speech and syncs lip movements to create a realistic talking head video. This uses free Gradio spaces so it may take 30-60 seconds.
                </p>
              </div>
            </div>
          </div>

          {/* Generate */}
          <button
            onClick={handleGenerate}
            disabled={generating || !canGenerate}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Video...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Lip Sync Video
              </>
            )}
          </button>

          {/* Progress */}
          {generating && (
            <div className="glass-card p-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-400">{statusMsg}</span>
                <span className="text-violet-400 font-medium">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-brand-500 transition-all duration-700" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="glass-card p-4 border-red-500/20">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-400">Generation Failed</p>
                  <p className="text-xs text-gray-400 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Preview */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Preview</h3>
          <div className="aspect-[9/16] max-h-[500px] rounded-xl overflow-hidden bg-surface-300 flex items-center justify-center relative mx-auto">
            {result ? (
              <>
                <video src={result} controls autoPlay className="w-full h-full object-contain bg-black" />
                <div className="absolute bottom-4 right-4">
                  <a href={result} download className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-all">
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </>
            ) : generating ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                <p className="text-sm text-gray-400">{statusMsg}</p>
                <p className="text-xs text-gray-600">This may take up to 60 seconds</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-600">
                <Video className="w-16 h-16" />
                <p className="text-sm text-center px-4">Upload a portrait and add audio to create a lip-synced video</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
