"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { X, Save, Trash2, Star } from "lucide-react";
import { StarRating } from "@/components/star-rating";
import { GearEditor } from "@/components/gear-editor";
import { RelicEditor, type RelicData } from "@/components/relic-editor";
import {
  RARITY_COLORS,
  calcFinalStats,
  type Artifact,
} from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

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

export interface UserChampionFull {
  id: number;
  starRank: number;
  ascensionLevel: number;
  level: number;
  blessingName?: string | null;
  blessingLevel: number;
  champion: Champion;
  artifacts: Artifact[];
  relic?: RelicData | null;
}

interface Props {
  uc: UserChampionFull;
  onClose: () => void;
  onChange: (updated: UserChampionFull) => void;
  onSave: () => Promise<void>;
  onRemove: () => Promise<void>;
  onArtifactSave: (artifact: Artifact) => Promise<void>;
  onArtifactDelete: (slot: number) => Promise<void>;
  onRelicSave: (relic: RelicData) => Promise<void>;
  onRelicDelete: () => Promise<void>;
  saving: boolean;
}

// ─── Stat pill ────────────────────────────────────────────────────────────────

function StatPill({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center bg-surface rounded-xl p-2 min-w-0">
      <span className={`text-[9px] font-bold uppercase tracking-wide ${color}`}>{label}</span>
      <span className="text-sm font-bold text-white mt-0.5">{value}</span>
    </div>
  );
}

// ─── Affinity badge ───────────────────────────────────────────────────────────

const AFFINITY_COLORS: Record<string, string> = {
  Magic: "#3b82f6",
  Force: "#ef4444",
  Spirit: "#22c55e",
  Void: "#a855f7",
};

const ROLE_COLORS: Record<string, string> = {
  ATK: "#ef4444",
  DEF: "#3b82f6",
  HP: "#22c55e",
  Support: "#a855f7",
};

// ─── Main modal ───────────────────────────────────────────────────────────────

export function ChampionModal({
  uc,
  onClose,
  onChange,
  onSave,
  onRemove,
  onArtifactSave,
  onArtifactDelete,
  onRelicSave,
  onRelicDelete,
  saving,
}: Props) {
  const [tab, setTab] = useState<"stats" | "gear" | "relic" | "skills">("stats");
  const c = uc.champion;
  const rarityColor = RARITY_COLORS[c.rarity || ""] || "#9e9e9e";
  const affinityColor = AFFINITY_COLORS[c.affinity || ""] || "#9e9e9e";
  const roleColor = ROLE_COLORS[c.role || ""] || "#9e9e9e";
  const gearCount = uc.artifacts.filter((a) => a.mainStat).length;

  const finalStats = calcFinalStats(
    {
      baseHp: c.baseHp, baseAtk: c.baseAtk, baseDef: c.baseDef, baseSpd: c.baseSpd,
      baseCritRate: c.baseCritRate, baseCritDmg: c.baseCritDmg,
      baseResistance: c.baseResistance, baseAccuracy: c.baseAccuracy,
    },
    uc.level, uc.starRank, uc.artifacts
  );

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-surface rounded-2xl shadow-2xl border border-border flex flex-col"
        style={{ borderTopColor: rarityColor, borderTopWidth: 3 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header card ── */}
        <div className="relative flex gap-4 p-5 pb-4">
          {/* Portrait */}
          <div
            className="relative flex-shrink-0 w-24 h-32 rounded-xl overflow-hidden border-2 shadow-lg"
            style={{ borderColor: rarityColor }}
          >
            {c.imageUrl ? (
              <Image src={c.imageUrl} alt={c.name} fill className="object-cover object-top" unoptimized />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-4xl font-display font-bold"
                style={{ color: rarityColor }}
              >
                {c.name[0]}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold leading-tight" style={{ color: rarityColor }}>
                  {c.name}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">{c.faction}</p>
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors flex-shrink-0 mt-1">
                <X size={18} />
              </button>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${rarityColor}22`, color: rarityColor }}
              >
                {c.rarity}
              </span>
              {c.role && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${roleColor}22`, color: roleColor }}
                >
                  {c.role}
                </span>
              )}
              {c.affinity && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${affinityColor}22`, color: affinityColor }}
                >
                  {c.affinity}
                </span>
              )}
            </div>

            {/* Stars */}
            <div className="flex gap-0.5 mt-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={
                    i < uc.ascensionLevel
                      ? "text-pink-400 fill-pink-400"
                      : i < uc.starRank
                      ? "text-gold fill-gold"
                      : "text-gray-700"
                  }
                />
              ))}
              <span className="text-xs text-gray-500 ml-2">Lv.{uc.level}</span>
              {uc.blessingName && (
                <span className="text-xs text-purple-400 ml-2">✦ {uc.blessingName} {uc.blessingLevel}</span>
              )}
            </div>

            {/* Quick stat strip */}
            <div className="grid grid-cols-4 gap-1.5 mt-3">
              <StatPill label="HP"  value={finalStats.hp.toLocaleString()} color="text-red-400" />
              <StatPill label="ATK" value={finalStats.atk.toLocaleString()} color="text-orange-400" />
              <StatPill label="DEF" value={finalStats.def.toLocaleString()} color="text-blue-400" />
              <StatPill label="SPD" value={finalStats.spd} color="text-green-400" />
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex border-b border-border px-5">
          {(["stats", "gear", "relic", "skills"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-colors ${
                tab === t ? "border-gold text-gold" : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              {t === "gear" ? `Gear (${gearCount}/9)` : t === "stats" ? "Stats & Edit" : t === "relic" ? "Relic" : "Skills"}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <div className="p-5 flex-1">

          {/* Stats & Edit */}
          {tab === "stats" && (
            <div className="space-y-5">
              {/* Full stat grid */}
              <div>
                <p className="text-xs text-gray-500 mb-2">
                  Final Stats — Lv.{uc.level} {uc.starRank}★
                  {gearCount > 0 && <span className="text-gold ml-1">+ {gearCount} gear pieces</span>}
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {[
                    { label: "HP",     value: finalStats.hp.toLocaleString(),   color: "text-red-400" },
                    { label: "ATK",    value: finalStats.atk.toLocaleString(),   color: "text-orange-400" },
                    { label: "DEF",    value: finalStats.def.toLocaleString(),   color: "text-blue-400" },
                    { label: "SPD",    value: finalStats.spd,                    color: "text-green-400" },
                    { label: "C.RATE", value: `${finalStats.critRate}%`,         color: "text-yellow-400" },
                    { label: "C.DMG",  value: `${finalStats.critDmg}%`,         color: "text-yellow-300" },
                    { label: "RES",    value: finalStats.resistance,             color: "text-purple-400" },
                    { label: "ACC",    value: finalStats.accuracy,               color: "text-cyan-400" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-surface-2 rounded-xl p-2 text-center">
                      <p className={`text-[9px] font-bold ${color}`}>{label}</p>
                      <p className="text-sm font-bold text-white mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Edit fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Star Rank</label>
                  <StarRating
                    value={uc.starRank}
                    ascensionLevel={uc.ascensionLevel}
                    onChange={(v) => onChange({ ...uc, starRank: v })}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Level</label>
                    <input type="number" min={1} max={60} className="input text-sm py-1.5"
                      value={uc.level}
                      onChange={(e) => onChange({ ...uc, level: Math.min(60, Math.max(1, Number(e.target.value))) })} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Ascension</label>
                    <select className="select text-sm py-1.5" value={uc.ascensionLevel}
                      onChange={(e) => onChange({ ...uc, ascensionLevel: Number(e.target.value) })}>
                      {[0,1,2,3,4,5,6].map((n) => (
                        <option key={n} value={n}>{n === 0 ? "None" : `${n}★`}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Blessing</label>
                    <input type="text" className="input text-sm py-1.5" placeholder="e.g. Brimstone"
                      value={uc.blessingName || ""}
                      onChange={(e) => onChange({ ...uc, blessingName: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Blessing Lv.</label>
                    <input type="number" min={1} max={10} className="input text-sm py-1.5"
                      value={uc.blessingLevel}
                      onChange={(e) => onChange({ ...uc, blessingLevel: Number(e.target.value) })} />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button onClick={onSave} disabled={saving} className="btn-gold flex items-center gap-1.5 text-sm py-2 px-5">
                  <Save size={14} /> {saving ? "Saving…" : "Save Changes"}
                </button>
                <button onClick={onRemove} disabled={saving}
                  className="flex items-center gap-1.5 text-sm py-2 px-4 border border-red-800 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          )}

          {/* Gear */}
          {tab === "gear" && (
            <GearEditor
              artifacts={uc.artifacts}
              championImageUrl={c.imageUrl}
              championName={c.name}
              championFaction={c.faction}
              onSave={onArtifactSave}
              onDelete={onArtifactDelete}
            />
          )}

          {/* Relic */}
          {tab === "relic" && (
            <RelicEditor
              relic={uc.relic}
              userChampionId={uc.id}
              onSave={onRelicSave}
              onDelete={onRelicDelete}
            />
          )}

          {/* Skills */}
          {tab === "skills" && (
            <div className="space-y-3">
              {c.skills && c.skills.length > 0 ? (
                c.skills.map((skill, i) => (
                  <div key={i} className="bg-surface-2 rounded-xl p-3">
                    <p className="font-semibold text-gold text-sm">{skill.name}</p>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{skill.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No skill data available for this champion.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
