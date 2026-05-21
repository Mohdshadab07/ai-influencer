import { Check, Loader2, Circle } from "lucide-react";

const PIPELINE_STEPS = [
  { key: "character_image", label: "Portrait" },
  { key: "topic", label: "Topic" },
  { key: "metadata", label: "Caption" },
  { key: "scene_image", label: "Scene" },
  { key: "post_image", label: "Post" },
];

interface Props {
  completedSteps: string[];
  currentStep?: string;
  failed?: boolean;
}

export default function PipelineProgress({ completedSteps, currentStep, failed }: Props) {
  return (
    <div className="flex items-center gap-1">
      {PIPELINE_STEPS.map(({ key, label }, i) => {
        const done = completedSteps.includes(key);
        const active = currentStep?.includes(key);
        const isFailed = failed && active;

        return (
          <div key={key} className="flex items-center gap-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
                  isFailed
                    ? "bg-red-500/20 text-red-400 border border-red-500/40"
                    : done
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    : active
                    ? "bg-brand-500/20 text-brand-400 border border-brand-500/40"
                    : "bg-white/5 text-gray-600 border border-white/10"
                }`}
              >
                {done ? (
                  <Check className="w-3.5 h-3.5" />
                ) : active ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Circle className="w-3 h-3" />
                )}
              </div>
              <span className="text-[10px] mt-1 text-gray-500">{label}</span>
            </div>
            {i < PIPELINE_STEPS.length - 1 && (
              <div className={`w-4 h-px mb-4 ${done ? "bg-emerald-500/50" : "bg-white/10"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
