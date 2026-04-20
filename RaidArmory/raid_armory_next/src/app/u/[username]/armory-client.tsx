"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChampionCard } from "@/components/champion-card";
import { ChampionFilters } from "@/components/champion-filters";
import { CopyLinkButton } from "@/components/copy-link-button";
import { ChampionViewModal, type ViewUserChampion } from "@/components/champion-view-modal";
import { AiChat } from "@/components/ai-chat";
import { DUNGEONS } from "@/lib/utils";
import type { Artifact } from "@/lib/utils";
import { Shield, Trophy, Users, Search } from "lucide-react";

interface Champion {
  id: number;
  name: string;
  faction?: string | null;
  rarity?: string | null;
  affinity?: string | null;
  role?: string | null;
  imageUrl?: string | null;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseCritRate: number;
  baseCritDmg: number;
  baseResistance: number;
  baseAccuracy: number;
  skills?: Array<{ name: string; description: string }>;
}

interface UserChampion {
  id: number;
  starRank: number;
  ascensionLevel: number;
  level: number;
  blessingName?: string | null;
  blessingLevel: number;
  champion: Champion;
  artifacts: Artifact[];
}

interface DungeonProgress {
  dragon: number; iceGolem: number; spider: number; fireKnight: number;
  minotaur: number; clanBossDifficulty: number; hydraDifficulty: number;
  demonLord: number; sandDevil: number; ironTwins: number;
}

interface GreatHallBonus {
  hp: number; atk: number; def: number; spd: number;
  critRate: number; critDmg: number; resistance: number; accuracy: number;
}

interface User {
  id: number;
  username: string;
  arenaRank: string;
  arenaTier: number;
  clanName?: string | null;
  serverRegion?: string | null;
  accountPower: number;
  userChampions: UserChampion[];
  dungeonProgress?: DungeonProgress | null;
  greatHallBonus?: GreatHallBonus | null;
}

const TABS = ["Roster", "Dungeons", "Great Hall"] as const;
type Tab = typeof TABS[number];

const CLAN_BOSS_LABELS = ["Easy", "Normal", "Hard", "Brutal", "Nightmare", "Ultra-Nightmare", "Demon", "Titan"];
const HYDRA_LABELS = ["Easy", "Normal", "Hard", "Brutal", "Nightmare", "Cataclysm"];

export function ArmoryClient({ user }: { user: User }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Roster");
  const [filters, setFilters] = useState({ search: "", faction: "", rarity: "", affinity: "", role: "" });
  const [selectedUc, setSelectedUc] = useState<UserChampion | null>(null);
  const [playerSearch, setPlayerSearch] = useState("");

  const filtered = user.userChampions.filter((uc) => {
    const c = uc.champion;
    if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.faction && c.faction !== filters.faction) return false;
    if (filters.rarity && c.rarity !== filters.rarity) return false;
    if (filters.affinity && c.affinity !== filters.affinity) return false;
    if (filters.role && c.role !== filters.role) return false;
    return true;
  });

  const handlePlayerSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = playerSearch.trim().toLowerCase();
    if (q) router.push(`/u/${q}`);
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Player search */}
      <form onSubmit={handlePlayerSearch} className="flex gap-2 mb-6 max-w-sm">
        <input
          type="text"
          value={playerSearch}
          onChange={(e) => setPlayerSearch(e.target.value)}
          placeholder="Search player armory..."
          className="input text-sm"
        />
        <button type="submit" className="btn-outline flex items-center gap-1.5 text-sm px-3 py-2 whitespace-nowrap">
          <Search size={14} /> Search
        </button>
      </form>

      {/* Account Overview */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-surface-2 border-2 border-gold flex items-center justify-center">
              <span className="font-display text-2xl font-bold text-gold">
                {user.username[0].toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-gold">{user.username}</h1>
              <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Trophy size={14} className="text-gold" />
                  {user.arenaRank} {user.arenaTier}
                </span>
                {user.clanName && (
                  <span className="flex items-center gap-1"><Users size={14} /> {user.clanName}</span>
                )}
                {user.serverRegion && <span>{user.serverRegion}</span>}
                {user.accountPower > 0 && (
                  <span><Shield size={14} className="inline mr-1" />{user.accountPower.toLocaleString()} power</span>
                )}
              </div>
            </div>
          </div>
          <CopyLinkButton url={shareUrl} />
        </div>
        <p className="mt-3 text-sm text-gray-500">{user.userChampions.length} champions in roster</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t ? "border-gold text-gold" : "border-transparent text-gray-400 hover:text-white"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Roster */}
      {tab === "Roster" && (
        <div>
          <div className="mb-4">
            <ChampionFilters filters={filters} onChange={setFilters} />
          </div>
          <p className="text-gray-500 text-sm mb-4">{filtered.length} champions</p>
          {filtered.length === 0 ? (
            <p className="text-center text-gray-600 py-16">No champions match your filters.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
              {filtered.map((uc) => (
                <ChampionCard
                  key={uc.id}
                  userChampion={uc as any}
                  selected={selectedUc?.id === uc.id}
                  onClick={() => setSelectedUc(selectedUc?.id === uc.id ? null : uc)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dungeons */}
      {tab === "Dungeons" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DUNGEONS.map(({ key, label, maxStage }) => {
            const progress = user.dungeonProgress?.[key as keyof DungeonProgress] ?? 0;
            const pct = Math.round((Number(progress) / maxStage) * 100);
            const isCb = key === "clanBossDifficulty";
            const isHydra = key === "hydraDifficulty";
            const displayLabel = isCb
              ? (CLAN_BOSS_LABELS[Number(progress)] ?? `Stage ${progress}`)
              : isHydra
              ? (HYDRA_LABELS[Number(progress)] ?? `Stage ${progress}`)
              : `Stage ${progress}`;
            return (
              <div key={key} className="card">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sm">{label}</span>
                  <span className="text-gold text-sm font-semibold">{displayLabel}</span>
                </div>
                <div className="w-full bg-surface-2 rounded-full h-2">
                  <div className="bg-gold h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">{pct}% of max</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Great Hall */}
      {tab === "Great Hall" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {user.greatHallBonus && (
            [
              ["HP", user.greatHallBonus.hp], ["ATK", user.greatHallBonus.atk],
              ["DEF", user.greatHallBonus.def], ["SPD", user.greatHallBonus.spd],
              ["C.RATE", user.greatHallBonus.critRate], ["C.DMG", user.greatHallBonus.critDmg],
              ["RES", user.greatHallBonus.resistance], ["ACC", user.greatHallBonus.accuracy],
            ] as [string, number][]
          ).map(([stat, level]) => (
            <div key={stat} className="card text-center">
              <p className="text-gray-400 text-sm">{stat}</p>
              <p className="font-display text-2xl font-bold text-gold">{level}</p>
              <p className="text-xs text-gray-500">Level</p>
            </div>
          ))}
        </div>
      )}

      {/* Champion view modal */}
      {selectedUc && (
        <ChampionViewModal
          uc={selectedUc as unknown as ViewUserChampion}
          onClose={() => setSelectedUc(null)}
        />
      )}

      {/* AI chat — floating */}
      <AiChat hasArmory={false} />
    </div>
  );
}
