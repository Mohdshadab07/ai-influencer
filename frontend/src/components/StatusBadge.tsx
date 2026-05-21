const COLORS: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  paused: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  archived: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  pending: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  ready: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  published: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  failed: "bg-red-500/15 text-red-400 border-red-500/30",
  mock_published: "bg-violet-500/15 text-violet-400 border-violet-500/30",
};

export default function StatusBadge({ status }: { status: string }) {
  const processing = ![
    "active", "paused", "archived", "pending", "ready", "published", "failed", "mock_published",
  ].includes(status);

  const color = processing
    ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
    : COLORS[status] ?? COLORS.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
      {processing && (
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
      )}
      {status.replace(/_/g, " ")}
    </span>
  );
}
