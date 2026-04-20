"use client";
import Image from "next/image";
import { Star } from "lucide-react";
import { RARITY_COLORS, FACTION_COLORS, calcStatAtLevel } from "@/lib/utils";

const ROLE_COLORS: Record<string, string> = {
  ATK: "#ef4444", DEF: "#3b82f6", HP: "#22c55e", Support: "#a855f7",
};

const AFFINITY_ICONS: Record<string, string> = {
  Magic: "🔵", Force: "🔴", Spirit: "🟢", Void: "🟣",
};

interface Champion {
  id: number;
  name: string;
  faction?: string | null;
  rarity?: string | null;
  affinity?: string | null;
  role?: string | null;
  imageUrl?: string | null;
  baseHp?: number;
  baseAtk?: number;
  baseDef?: number;
  baseSpd?: number;
}

interface UserChampion {
  id: number;
  starRank: number;
  ascensionLevel: number;
  level: number;
  champion: Champion;
}

interface Props {
  champion?: Champion;
  userChampion?: UserChampion;
  onClick?: () => void;
  showAdd?: boolean;
  onAdd?: () => void;
  selected?: boolean;
}

export function ChampionCard({ champion: c, userChampion: uc, onClick, showAdd, onAdd, selected }: Props) {
  const champion = c || uc?.champion;
  if (!champion) return null;

  const rarityColor = RARITY_COLORS[champion.rarity || ""] || "#9e9e9e";
  const factionColor = FACTION_COLORS[champion.faction || ""] || "#555";
  const role = champion.role || "?";
  const roleColor = ROLE_COLORS[role] || "#9e9e9e";

  const hp  = uc && champion.baseHp  ? calcStatAtLevel(champion.baseHp,  uc.level, uc.starRank).toLocaleString() : champion.baseHp?.toLocaleString() ?? "—";
  const atk = uc && champion.baseAtk ? calcStatAtLevel(champion.baseAtk, uc.level, uc.starRank) : champion.baseAtk ?? "—";
  const def = uc && champion.baseDef ? calcStatAtLevel(champion.baseDef, uc.level, uc.starRank) : champion.baseDef ?? "—";
  const spd = champion.baseSpd ?? "—";

  return (
    <div
      className={`relative bg-surface rounded-xl overflow-hidden cursor-pointer transition-all duration-200 border ${
        selected ? "border-gold scale-105 shadow-lg shadow-gold/20" : "border-border hover:border-gold/50 hover:scale-105"
      }`}
      style={{ borderTopColor: rarityColor, borderTopWidth: 3 }}
      onClick={onClick}
    >
      {/* Portrait */}
      <div className="relative aspect-square bg-surface-2">
        {champion.imageUrl ? (
          <Image src={champion.imageUrl} alt={champion.name} fill className="object-cover" unoptimized />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl font-display font-bold"
            style={{ color: rarityColor, backgroundColor: `${factionColor}22` }}>
            {champion.name[0]}
          </div>
        )}

        {/* Role tag */}
        <div className="absolute top-1 left-1 text-[9px] font-bold px-1 py-0.5 rounded"
          style={{ backgroundColor: `${roleColor}cc`, color: "#fff" }}>
          {role}
        </div>

        {/* Affinity */}
        <div className="absolute top-1 right-1 text-sm leading-none">
          {AFFINITY_ICONS[champion.affinity || ""] || ""}
        </div>

        {/* Level badge */}
        {uc && (
          <div className="absolute bottom-1 right-1 bg-black/70 text-[9px] px-1 py-0.5 rounded text-white font-medium">
            Lv.{uc.level}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-1.5">
        <p className="text-[10px] font-semibold truncate leading-tight" style={{ color: rarityColor }}>
          {champion.name}
        </p>

        {/* Stars */}
        {uc && (
          <div className="flex gap-0.5 mt-0.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Star key={i} size={8} className={
                i < uc.ascensionLevel ? "text-pink-400 fill-pink-400"
                : i < uc.starRank ? "text-gold fill-gold"
                : "text-gray-700"
              } />
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-x-1 mt-1">
          <div className="text-[8px]"><span className="text-red-400">HP </span><span className="text-white">{hp}</span></div>
          <div className="text-[8px]"><span className="text-orange-400">ATK </span><span className="text-white">{atk}</span></div>
          <div className="text-[8px]"><span className="text-blue-400">DEF </span><span className="text-white">{def}</span></div>
          <div className="text-[8px]"><span className="text-green-400">SPD </span><span className="text-white">{spd}</span></div>
        </div>
      </div>

      {/* Add overlay */}
      {showAdd && (
        <button onClick={(e) => { e.stopPropagation(); onAdd?.(); }}
          className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-gold font-semibold text-xs">
          + Add
        </button>
      )}

      {/* Owned overlay */}
      {showAdd === false && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <span className="text-[10px] text-gray-400 font-medium">Owned</span>
        </div>
      )}
    </div>
  );
}
