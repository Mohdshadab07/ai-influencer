import { Link, useLocation } from "react-router-dom";
import {
  Sparkles,
  Compass,
  Zap,
  Heart,
  HelpCircle,
  MessageSquare,
  Settings,
  Search,
  Bell,
  Plus,
  Users,
  Image,
} from "lucide-react";
import type { ReactNode } from "react";

const SIDE_NAV = [
  { to: "/", icon: Compass, label: "Studio" },
  { to: "/create", icon: Zap, label: "Create" },
  { to: "/influencers", icon: Users, label: "Influencers" },
  { to: "/gallery", icon: Image, label: "Gallery" },
  { to: "/favorites", icon: Heart, label: "Favorites" },
  { to: "/help", icon: HelpCircle, label: "Help" },
  { to: "/messages", icon: MessageSquare, label: "Messages" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-surface-500">
      {/* Sidebar - Icon only */}
      <aside className="w-[72px] flex-shrink-0 border-r border-white/[0.06] bg-surface-600 flex flex-col items-center py-4">
        {/* Logo */}
        <Link to="/" className="mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center animate-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </Link>

        {/* Nav Icons */}
        <nav className="flex-1 flex flex-col items-center gap-1">
          {SIDE_NAV.map(({ to, icon: Icon, label }) => {
            const active =
              to === "/"
                ? pathname === "/"
                : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                title={label}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 group relative ${
                  active
                    ? "bg-brand-600/20 text-brand-400"
                    : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="absolute left-14 px-2.5 py-1 rounded-lg bg-gray-800 text-white text-xs font-medium opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity z-50 shadow-xl">
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Icons */}
        <div className="flex flex-col items-center gap-1 mt-auto">
          <Link
            to="/settings"
            title="Settings"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all"
          >
            <Settings className="w-5 h-5" />
          </Link>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-xs font-bold cursor-pointer mt-2">
            U
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.06] bg-surface-500/80 backdrop-blur-md flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold tracking-tight">Vantix</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-brand-600/30 text-brand-400 uppercase tracking-wider">Beta</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search for content..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/[0.08] text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-brand-500/50 transition-all"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">Credits: 10</span>
            </div>
            <button className="btn-primary text-xs flex items-center gap-1.5">
              Upgrade
              <Sparkles className="w-3 h-3" />
            </button>
            <button className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-all relative">
              <Bell className="w-4.5 h-4.5" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-xs font-bold cursor-pointer ring-2 ring-brand-500/30">
              U
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
