import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  Video,
  Wand2,
  Users,
  Globe,
  Layers,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Crown,
  Sparkles,
  Play,
  Image as ImageIcon,
} from "lucide-react";

const HERO_SLIDES = [
  {
    id: "photoshoot",
    tag: "Image",
    tagColor: "bg-brand-600",
    title: "AI PhotoShoot",
    subtitle: "From casual to ultra realistic studio-grade portraits",
    cta: "Create AI PhotoShoot",
    ctaLink: "/create/photoshoot",
    gradient: "from-brand-700/80 via-purple-900/60 to-transparent",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=400&fit=crop",
  },
  {
    id: "lipsync",
    tag: "Video",
    tagColor: "bg-violet-600",
    title: "Lip Sync Video",
    subtitle: "Turn any portrait into a talking, lip-synced video",
    cta: "Create Lip Sync",
    ctaLink: "/create/lipsync",
    gradient: "from-violet-900/80 via-indigo-900/60 to-transparent",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop",
  },
  {
    id: "vfx",
    tag: "VFX",
    tagColor: "bg-orange-600",
    title: "VFX Studio",
    subtitle: "Hollywood-style VFX for every creator",
    cta: "Create VFX",
    ctaLink: "/create/vfx",
    gradient: "from-orange-900/80 via-red-900/60 to-transparent",
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&h=400&fit=crop",
  },
  {
    id: "faceswap",
    tag: "Create",
    tagColor: "bg-emerald-600",
    title: "Face Swap",
    subtitle: "Swap faces with cinematic realism",
    cta: "Try Face Swap",
    ctaLink: "/create/faceswap",
    gradient: "from-emerald-900/80 via-teal-900/60 to-transparent",
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&h=400&fit=crop",
  },
  {
    id: "worldtour",
    tag: "Image",
    tagColor: "bg-blue-600",
    title: "World Tour",
    subtitle: "Travel the world without leaving home",
    cta: "Create World Tour",
    ctaLink: "/create/photoshoot",
    gradient: "from-blue-900/80 via-cyan-900/60 to-transparent",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop",
  },
];

const TOOLS = [
  {
    icon: Camera,
    title: "AI PhotoShoot",
    desc: "Studio-grade AI portraits & photoshoots",
    link: "/create/photoshoot",
    color: "from-brand-600 to-pink-600",
    tag: "Image",
  },
  {
    icon: Video,
    title: "Lip Sync Video",
    desc: "Create talking head videos with perfect lip sync",
    link: "/create/lipsync",
    color: "from-violet-600 to-indigo-600",
    tag: "Video",
  },
  {
    icon: Wand2,
    title: "VFX Studio",
    desc: "Add Hollywood-style visual effects to any image",
    link: "/create/vfx",
    color: "from-orange-600 to-red-600",
    tag: "VFX",
  },
  {
    icon: Users,
    title: "Face Swap",
    desc: "Swap faces between photos with AI precision",
    link: "/create/faceswap",
    color: "from-emerald-600 to-teal-600",
    tag: "Create",
  },
  {
    icon: Globe,
    title: "World Tour",
    desc: "Place yourself at any location in the world",
    link: "/create/photoshoot",
    color: "from-blue-600 to-cyan-600",
    tag: "Image",
  },
  {
    icon: Layers,
    title: "AI Influencer",
    desc: "Create & manage AI influencer personas with auto-posting",
    link: "/influencers",
    color: "from-fuchsia-600 to-purple-600",
    tag: "Create",
  },
];

const TRENDING = [
  { title: "Cyberpunk Portrait", type: "Image", views: "12.4k", img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=300&h=300&fit=crop" },
  { title: "Dance Reel VFX", type: "Video", views: "8.2k", img: "https://images.unsplash.com/photo-1547153760-18fc86c1dd3e?w=300&h=300&fit=crop" },
  { title: "Fashion Editorial", type: "Image", views: "15.1k", img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=300&h=300&fit=crop" },
  { title: "Epic Explosion VFX", type: "VFX", views: "22.3k", img: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300&h=300&fit=crop" },
  { title: "Talking Avatar", type: "Video", views: "9.7k", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop" },
  { title: "Street Style Shoot", type: "Image", views: "11.8k", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop" },
];

const TOP_CREATORS = [
  { name: "Sara_AI", avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop", followers: "24.5k", niche: "Fashion" },
  { name: "TechVision", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop", followers: "18.2k", niche: "Tech" },
  { name: "FoodieAI", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop", followers: "32.1k", niche: "Food" },
  { name: "FitnessPro", avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop", followers: "15.8k", niche: "Fitness" },
];

export default function Studio() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => setCurrentSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setCurrentSlide((s) => (s + 1) % HERO_SLIDES.length);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span className="text-2xl">🎬</span> Studio
          </h1>
          <p className="text-gray-400 mt-1">Create ultra-realistic cinematic AI content in one place.</p>
        </div>
        <Link to="/create" className="btn-primary flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          Create Your Own
        </Link>
      </div>

      {/* Hero Carousel */}
      <div className="relative">
        <div className="flex gap-4 overflow-hidden">
          {HERO_SLIDES.map((slide, i) => {
            const offset = i - currentSlide;
            const isVisible = Math.abs(offset) <= 2;
            return (
              <Link
                key={slide.id}
                to={slide.ctaLink}
                className="flex-shrink-0 w-[380px] h-[240px] rounded-2xl overflow-hidden relative group transition-all duration-500"
                style={{
                  transform: `translateX(${offset * -400 + (HERO_SLIDES.length > 3 ? 0 : 0)}px)`,
                  opacity: isVisible ? 1 : 0,
                }}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${slide.gradient}`} />
                <div className="absolute inset-0 bg-black/20" />

                {/* Tag */}
                <div className="absolute top-4 left-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-semibold text-white ${slide.tagColor}`}>
                    {slide.tag}
                  </span>
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-xl font-bold mb-1">{slide.title}</h3>
                  <p className="text-sm text-gray-300 mb-3">{slide.subtitle}</p>
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-sm font-semibold transition-all">
                    {slide.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Carousel Controls */}
        <button onClick={prevSlide} className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 w-8 h-8 rounded-full bg-white/10 backdrop-blur flex items-center justify-center hover:bg-white/20 transition-all z-10">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button onClick={nextSlide} className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 w-8 h-8 rounded-full bg-white/10 backdrop-blur flex items-center justify-center hover:bg-white/20 transition-all z-10">
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-4">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentSlide ? "w-6 bg-brand-500" : "w-2 bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Creation Tools Grid */}
      <div>
        <h2 className="text-xl font-bold mb-5">Create Content</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.title}
              to={tool.link}
              className="glass-card p-5 group hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <tool.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold">{tool.title}</h3>
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/10 text-gray-400">{tool.tag}</span>
              </div>
              <p className="text-sm text-gray-400">{tool.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Trending & Top Creators */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trending */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-400" />
              Trending
            </h2>
            <Link to="/gallery" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {TRENDING.map((item) => (
              <div key={item.title} className="group cursor-pointer">
                <div className="aspect-square rounded-xl overflow-hidden relative">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-2 right-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-black/50 backdrop-blur text-white">
                      {item.type}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-1">
                      {item.type === "Video" ? <Play className="w-3 h-3 text-brand-400" /> : <ImageIcon className="w-3 h-3 text-brand-400" />}
                      <span className="text-xs text-gray-300">{item.views}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm font-medium mt-2 truncate">{item.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Creators */}
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-5">
            <Crown className="w-5 h-5 text-yellow-400" />
            Top Creators
          </h2>
          <div className="space-y-3">
            {TOP_CREATORS.map((creator, i) => (
              <div key={creator.name} className="glass-card p-3 flex items-center gap-3 hover:border-brand-500/20 transition-all cursor-pointer">
                <span className="text-sm font-bold text-gray-500 w-5">#{i + 1}</span>
                <img src={creator.avatar} alt={creator.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{creator.name}</p>
                  <p className="text-xs text-gray-500">{creator.niche}</p>
                </div>
                <span className="text-xs font-medium text-brand-400">{creator.followers}</span>
              </div>
            ))}
          </div>
          <Link to="/influencers" className="block mt-3 text-center text-sm text-gray-400 hover:text-brand-400 transition-colors">
            View all creators
          </Link>
        </div>
      </div>
    </div>
  );
}
