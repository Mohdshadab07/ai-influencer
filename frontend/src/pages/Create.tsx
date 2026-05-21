import { Link } from "react-router-dom";
import { Camera, Video, Wand2, Users, Globe, Layers, ArrowRight, Sparkles } from "lucide-react";

const TOOLS = [
  {
    icon: Camera,
    title: "AI PhotoShoot",
    desc: "Generate ultra-realistic studio-grade portraits and photoshoots. Choose your style, pose, and setting.",
    link: "/create/photoshoot",
    color: "from-brand-600 to-pink-600",
    tag: "Image",
    features: ["Studio Portraits", "Fashion Shoots", "Character Design"],
  },
  {
    icon: Video,
    title: "Lip Sync Video",
    desc: "Upload a portrait and audio to create a perfectly lip-synced talking head video.",
    link: "/create/lipsync",
    color: "from-violet-600 to-indigo-600",
    tag: "Video",
    features: ["Word-level Sync", "Natural Expressions", "HD Output"],
  },
  {
    icon: Wand2,
    title: "VFX Studio",
    desc: "Add Hollywood-style visual effects — explosions, portals, energy blasts, and more.",
    link: "/create/vfx",
    color: "from-orange-600 to-red-600",
    tag: "VFX",
    features: ["Cinematic Effects", "Particle Systems", "Background Replace"],
  },
  {
    icon: Users,
    title: "Face Swap",
    desc: "Seamlessly swap faces between two photos with photorealistic AI precision.",
    link: "/create/faceswap",
    color: "from-emerald-600 to-teal-600",
    tag: "Create",
    features: ["High Fidelity", "Lighting Match", "Expression Preserve"],
  },
  {
    icon: Globe,
    title: "World Tour",
    desc: "Place yourself at any famous landmark or exotic location in the world.",
    link: "/create/photoshoot",
    color: "from-blue-600 to-cyan-600",
    tag: "Image",
    features: ["100+ Locations", "Realistic Lighting", "Shadow Match"],
  },
  {
    icon: Layers,
    title: "AI Influencer Posts",
    desc: "Automated content pipeline — create AI influencer personas that post daily.",
    link: "/influencers",
    color: "from-fuchsia-600 to-purple-600",
    tag: "Automation",
    features: ["Auto Topics", "Scene Generation", "Daily Posting"],
  },
];

export default function Create() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-600/10 border border-brand-600/20 text-brand-400 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Vantix Creation Studio
        </div>
        <h1 className="text-4xl font-bold mb-3">What do you want to create?</h1>
        <p className="text-gray-400">Choose a tool below to start creating ultra-realistic AI content</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TOOLS.map((tool) => (
          <Link
            key={tool.title}
            to={tool.link}
            className="glass-card group hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
          >
            {/* Glow effect */}
            <div className={`h-1 w-full bg-gradient-to-r ${tool.color} opacity-0 group-hover:opacity-100 transition-opacity`} />

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <tool.icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-[10px] font-medium px-2 py-1 rounded-md bg-white/5 text-gray-400 border border-white/[0.06]">
                  {tool.tag}
                </span>
              </div>

              <h3 className="text-lg font-bold mb-2">{tool.title}</h3>
              <p className="text-sm text-gray-400 mb-4 leading-relaxed">{tool.desc}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {tool.features.map((f) => (
                  <span key={f} className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 text-gray-500">{f}</span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-brand-400 text-sm font-semibold group-hover:gap-3 transition-all">
                Start Creating <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
