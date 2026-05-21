import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Upload, Sparkles, Download, Loader2, ArrowLeftRight } from "lucide-react";

export default function FaceSwap() {
  const navigate = useNavigate();
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [targetPreview, setTargetPreview] = useState<string | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFile, setTargetFile] = useState<File | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleUpload = (type: "source" | "target") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (type === "source") {
          setSourcePreview(reader.result as string);
          setSourceFile(file);
        } else {
          setTargetPreview(reader.result as string);
          setTargetFile(file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSwap = () => {
    const tmpPrev = sourcePreview;
    const tmpFile = sourceFile;
    setSourcePreview(targetPreview);
    setSourceFile(targetFile);
    setTargetPreview(tmpPrev);
    setTargetFile(tmpFile);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setResult(null);
    try {
      const formData = new FormData();
      if (sourceFile) formData.append("source", sourceFile);
      if (targetFile) formData.append("target", targetFile);

      const res = await fetch("/api/studio/faceswap", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.image_url) setResult(data.image_url);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center">
          <Users className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Face Swap</h1>
          <p className="text-sm text-gray-400">Seamlessly swap faces between two photos with AI</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Upload */}
        <div className="space-y-5">
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-4">Upload Images</h3>

            <div className="flex items-center gap-4">
              {/* Source */}
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-2 font-medium">SOURCE FACE</p>
                <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-white/10 hover:border-emerald-500/30 cursor-pointer transition-all group overflow-hidden">
                  {sourcePreview ? (
                    <img src={sourcePreview} alt="Source" className="h-full w-full object-cover" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-gray-500 mb-1.5 group-hover:text-emerald-400 transition-colors" />
                      <span className="text-xs text-gray-500">Upload face</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload("source")} />
                </label>
              </div>

              {/* Swap Button */}
              <button
                onClick={handleSwap}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-all flex-shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4 text-gray-400" />
              </button>

              {/* Target */}
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-2 font-medium">TARGET IMAGE</p>
                <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-white/10 hover:border-emerald-500/30 cursor-pointer transition-all group overflow-hidden">
                  {targetPreview ? (
                    <img src={targetPreview} alt="Target" className="h-full w-full object-cover" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-gray-500 mb-1.5 group-hover:text-emerald-400 transition-colors" />
                      <span className="text-xs text-gray-500">Upload target</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload("target")} />
                </label>
              </div>
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium">How it works</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Upload the face you want to use (source) and the image where you want to place it (target).
                  Our AI will seamlessly blend the source face onto the target while preserving lighting, angle, and expression.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating || !sourcePreview || !targetPreview}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Swapping Faces...
              </>
            ) : (
              <>
                <Users className="w-5 h-5" />
                Swap Faces
              </>
            )}
          </button>
        </div>

        {/* Right: Result */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Result</h3>
          <div className="aspect-square rounded-xl overflow-hidden bg-surface-300 flex items-center justify-center relative">
            {result ? (
              <>
                <img src={result} alt="Face Swap Result" className="w-full h-full object-cover" />
                <div className="absolute bottom-4 right-4">
                  <a href={result} download className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-all">
                    <Download className="w-5 h-5" />
                  </a>
                </div>
              </>
            ) : generating ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                <p className="text-sm text-gray-400">AI is swapping faces...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-600">
                <Users className="w-16 h-16" />
                <p className="text-sm text-center px-4">Upload two images to swap faces</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
