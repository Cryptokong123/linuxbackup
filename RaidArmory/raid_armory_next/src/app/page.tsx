import Link from "next/link";
import Image from "next/image";
import { Shield, Users, Sword, Brain, Star, Zap, Trophy, ChevronRight } from "lucide-react";

const FACTIONS = [
  { name: "Banner Lords", color: "#1565c0" },
  { name: "High Elves", color: "#00897b" },
  { name: "Sacred Order", color: "#f9a825" },
  { name: "Undead Hordes", color: "#37474f" },
  { name: "Dark Elves", color: "#6a1b9a" },
  { name: "Demonspawn", color: "#b71c1c" },
  { name: "Barbarians", color: "#bf360c" },
  { name: "Lizardmen", color: "#2e7d32" },
];

const FEATURES = [
  {
    icon: Shield,
    title: "Champion Roster",
    desc: "Track every champion with full gear, masteries, ascension, and calculated stats.",
    color: "#c9a84c",
  },
  {
    icon: Users,
    title: "Public Armory",
    desc: "Share your armory at raidarmory.com/u/username. Anyone can view it — no login needed.",
    color: "#2196f3",
  },
  {
    icon: Sword,
    title: "Gear Builder",
    desc: "Equip artifacts and accessories with real in-game images. Stats update instantly.",
    color: "#ef4444",
  },
  {
    icon: Brain,
    title: "AI Advisor",
    desc: "Chat with an AI that knows your full roster, gear, and inventory. Get real advice.",
    color: "#a855f7",
  },
  {
    icon: Trophy,
    title: "Dungeon Progress",
    desc: "Track your highest stage cleared across all dungeons and clan content.",
    color: "#22c55e",
  },
  {
    icon: Zap,
    title: "Inventory",
    desc: "Log your unequipped gear so the AI can suggest the best builds for your champions.",
    color: "#f59e0b",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* ── Hero ── */}
      <section className="relative min-h-[85vh] flex items-center justify-center text-center px-4 overflow-hidden">
        {/* Hero background — Plarium press kit image */}
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://company.plarium.com/images/press-kits-raid-5.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-30"
          />
          {/* Same overlay treatment as the sim cards */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-background/70 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/60" />
        </div>

        {/* Gold top bar */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent opacity-60" />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Logo mark */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center">
              <Shield className="text-gold" size={24} />
            </div>
          </div>

          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gold-light via-gold to-gold-dark mb-4 leading-none tracking-tight">
            RaidArmory
          </h1>

          <p className="text-lg sm:text-xl text-gray-300 mb-2 font-light tracking-wide">
            RAID: Shadow Legends — Community Armory
          </p>
          <p className="text-gray-500 mb-10 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Build your champion roster, equip your gear, and share your armory with the world.
            Works on PC, iOS, and Android — no downloads, no game client required.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="group relative inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-background font-bold px-8 py-4 rounded-xl transition-all duration-200 text-base shadow-lg shadow-gold/20 hover:shadow-gold/40"
            >
              Build Your Armory
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/champions"
              className="inline-flex items-center gap-2 border border-gold/40 text-gold hover:bg-gold/10 px-8 py-4 rounded-xl transition-all duration-200 text-base"
            >
              Browse Champions
            </Link>
          </div>

          {/* Stats strip */}
          <div className="flex flex-wrap justify-center gap-8 mt-14 text-center">
            {[
              { value: "700+", label: "Champions" },
              { value: "36+", label: "Artifact Sets" },
              { value: "Free", label: "Forever" },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="font-display text-3xl font-bold text-gold">{value}</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Faction banner ── */}
      <section className="py-6 border-y border-border overflow-hidden">
        <div className="flex gap-3 animate-none">
          <div className="flex gap-3 flex-wrap justify-center px-4 max-w-6xl mx-auto">
            {FACTIONS.map((f) => (
              <div
                key={f.name}
                className="flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold"
                style={{ borderColor: `${f.color}44`, color: f.color, backgroundColor: `${f.color}11` }}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: f.color }} />
                {f.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
            Everything Your Armory Needs
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Built by the community, for the community. No API access required.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="group relative bg-surface border border-border rounded-2xl p-6 hover:border-opacity-60 transition-all duration-300 overflow-hidden"
              style={{ "--hover-color": color } as any}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl"
                style={{ backgroundColor: color }}
              />
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${color}18`, border: `1px solid ${color}33` }}
              >
                <Icon size={20} style={{ color }} />
              </div>
              <h3 className="font-display font-bold text-lg text-white mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-4 bg-surface/50 border-y border-border">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-12">
            Get Started in Minutes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create Account", desc: "Sign up and claim your username. Your armory URL is raidarmory.com/u/you." },
              { step: "02", title: "Build Your Roster", desc: "Add your champions, set their level, stars, and ascension. Equip gear from the fitting room." },
              { step: "03", title: "Share & Advise", desc: "Share your armory link anywhere. Chat with the AI advisor for personalised team advice." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="relative">
                <div className="font-display text-6xl font-black text-gold/10 mb-3 leading-none">{step}</div>
                <h3 className="font-display font-bold text-lg text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-center gap-1 mb-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={20} className="text-gold fill-gold" />
            ))}
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-black text-gold mb-4">
            Ready to Build?
          </h2>
          <p className="text-gray-400 mb-8">
            Join thousands of RAID players tracking their progress and sharing their armory.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-background font-bold px-10 py-4 rounded-xl transition-all duration-200 text-lg shadow-lg shadow-gold/20"
          >
            Create Your Armory — It&apos;s Free
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-8 px-4 text-center text-gray-600 text-xs">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield size={14} className="text-gold/40" />
          <span className="font-display text-gold/40 font-semibold">RaidArmory</span>
        </div>
        <p>Community-built fan site. Not affiliated with Plarium or RAID: Shadow Legends.</p>
      </footer>
    </div>
  );
}
