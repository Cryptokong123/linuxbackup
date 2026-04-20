"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, Star } from "lucide-react";
import {
  RARITY_COLORS,
  calcFinalStats,
  getArtifactImageUrl,
  getAccessoryImageUrl,
  ARTIFACT_SLOTS,
  type Artifact,
} from "@/lib/utils";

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

export interface ViewUserChampion {
  id: number;
  starRank: number;
  ascensionLevel: number;
  level: number;
  blessingName?: string | null;
  blessingLevel: number;
  champion: Champion;
  artifacts: Artifact[];
}

interface Props {
  uc: ViewUserChampion;
  onClose: () => void;
}

const QUALITY_COLORS: Record<string, string> = {
  Normal: "#9e9e9e", Magic: "#4caf50", Rare: "#2196f3", Epic: "#9c27b0", Legendary: "#ff9800",
};

const AFFINITY_COLORS: Record<string, string> = {
  Magic: "#3b82f6", Force: "#ef4444", Spirit: "#22c55e", Void: "#a855f7",
};

const ROLE_COLORS: Record<string, string> = {
  ATK: "#ef4444", DEF: "#3b82f6", HP: "#22c55e", Support: "#a855f7",
};

// Gear slot tooltip rendered via portal
function GearTooltip({ artifact, slotDef, anchorEl, faction }: {
  artifact: Artifact;
  slotDef: typeof ARTIFACT_SLOTS[number];
  anchorEl: HTMLElement;
  faction?: string | null;
}) {
  const rect = anchorEl.getBoundingClientRect();
  const qColor = artifact.quality ? QUALITY_COLORS[artifact.quality] ?? "#555" : "#555";
  const isAcc = slotDef.slot >= 7;
  const slotKey = (slotDef as any).slotKey ?? null;

  const imgUrl = isAcc
    ? getAccessoryImageUrl(slotDef.slot, faction)
    : artifact.setName ? getArtifactImageUrl(artifact.setName, slotKey) : null;

  const substats = [
    [artifact.substat1Name, artifact.substat1Value],
    [artifact.substat2Name, artifact.substat2Value],
    [artifact.substat3Name, artifact.substat3Value],
    [artifact.substat4Name, artifact.substat4Value],
  ].filter(([n]) => n) as [string, number][];

  // Position: prefer right of anchor, flip left if near edge
  const popW = 220;
  let left = rect.right + 8;
  if (left + popW > window.innerWidth - 8) left = rect.left - popW - 8;
  const top = Math.max(8, Math.min(rect.top, window.innerHeight - 300));

  return createPortal(
    <div
      style={{ position: "fixed", top, left, width: popW, zIndex: 10000, borderTopColor: qColor, borderTopWidth: 2 }}
      className="bg-surface border border-border rounded-xl shadow-2xl shadow-black/80 p-3 pointer-events-none"
    >
      <div className="flex items-center gap-2 mb-2" style={{ borderTopColor: qColor, borderTopWidth: 2, paddingTop: 4 }}>
        {imgUrl && (
          <Image src={imgUrl} alt={artifact.setName ?? ""} width={32} height={32} className="object-contain" unoptimized />
        )}
        <div>
          <p className="text-xs font-bold" style={{ color: qColor }}>
            {isAcc ? slotDef.label : `${artifact.setName} ${slotDef.label}`}
          </p>
          <p className="text-[10px] text-gray-400">{artifact.quality} · +{artifact.artifactLevel ?? 0}</p>
        </div>
      </div>
      {artifact.mainStat && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gold font-semibold">{artifact.mainStat}</span>
          <span className="text-white font-bold">{artifact.mainStatValue ?? "—"}</span>
        </div>
      )}
      {substats.length > 0 && (
        <div className="border-t border-border pt-1 mt-1 space-y-0.5">
          {substats.map(([name, val], i) => (
            <div key={i} className="flex justify-between text-[10px]">
              <span className="text-gray-400">{name}</span>
              <span className="text-gray-200">{val}</span>
            </div>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
}

function GearSlot({ slotDef, artifact, faction }: {
  slotDef: typeof ARTIFACT_SLOTS[number];
  artifact?: Artifact;
  faction?: string | null;
}) {
  const [hoverEl, setHoverEl] = useState<HTMLElement | null>(null);
  const qColor = artifact?.quality ? QUALITY_COLORS[artifact.quality] ?? "#444" : "#444";
  const filled = !!artifact?.mainStat;
  const slotKey = (slotDef as any).slotKey ?? null;
  const isAcc = slotDef.slot >= 7;

  const imgUrl = filled
    ? isAcc
      ? getAccessoryImageUrl(slotDef.slot, faction)
      : artifact?.setName ? getArtifactImageUrl(artifact.setName, slotKey) : null
    : null;

  return (
    <>
      <div
        className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 w-16 h-20 sm:w-[72px] sm:h-[88px] cursor-default ${
          filled ? "bg-surface-2" : "border-dashed border-border bg-surface-2/40"
        }`}
        style={filled ? { borderColor: qColor } : {}}
        onMouseEnter={(e) => filled && setHoverEl(e.currentTarget)}
        onMouseLeave={() => setHoverEl(null)}
      >
        <div className="w-9 h-9 flex items-center justify-center">
          {imgUrl ? (
            <Image src={imgUrl} alt={artifact?.setName ?? slotDef.label} width={36} height={36}
              className="object-contain drop-shadow-md" unoptimized />
          ) : (
            <span className="text-xl opacity-25">{slotDef.icon}</span>
          )}
        </div>
        <span className="text-[9px] text-gray-400 font-medium leading-none">{slotDef.label}</span>
        {filled && artifact?.artifactLevel != null && (
          <span className="absolute top-0.5 right-0.5 text-[8px] font-bold px-1 rounded"
            style={{ backgroundColor: `${qColor}33`, color: qColor }}>
            +{artifact.artifactLevel}
          </span>
        )}
      </div>
      {hoverEl && artifact && (
        <GearTooltip artifact={artifact} slotDef={slotDef} anchorEl={hoverEl} faction={faction} />
      )}
    </>
  );
}

export function ChampionViewModal({ uc, onClose }: Props) {
  const [tab, setTab] = useState<"stats" | "gear" | "skills">("stats");
  const c = uc.champion;
  const rarityColor = RARITY_COLORS[c.rarity || ""] || "#9e9e9e";
  const gearCount = uc.artifacts.filter((a) => a.mainStat).length;

  const finalStats = calcFinalStats(
    { baseHp: c.baseHp, baseAtk: c.baseAtk, baseDef: c.baseDef, baseSpd: c.baseSpd,
      baseCritRate: c.baseCritRate, baseCritDmg: c.baseCritDmg,
      baseResistance: c.baseResistance, baseAccuracy: c.baseAccuracy },
    uc.level, uc.starRank, uc.artifacts
  );

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const bySlot = Object.fromEntries(uc.artifacts.map((a) => [a.slot, a]));
  const leftSlots  = [1, 2, 3].map((n) => ARTIFACT_SLOTS.find((s) => s.slot === n)!);
  const rightSlots = [4, 5, 6].map((n) => ARTIFACT_SLOTS.find((s) => s.slot === n)!);
  const accSlots   = [7, 8, 9].map((n) => ARTIFACT_SLOTS.find((s) => s.slot === n)!);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-surface rounded-2xl shadow-2xl border border-border flex flex-col"
        style={{ borderTopColor: rarityColor, borderTopWidth: 3 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex gap-4 p-5 pb-4">
          <div className="relative flex-shrink-0 w-24 h-32 rounded-xl overflow-hidden border-2 shadow-lg" style={{ borderColor: rarityColor }}>
            {c.imageUrl ? (
              <Image src={c.imageUrl} alt={c.name} fill className="object-cover object-top" unoptimized />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl font-display font-bold" style={{ color: rarityColor }}>
                {c.name[0]}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold" style={{ color: rarityColor }}>{c.name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{c.faction}</p>
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors mt-1"><X size={18} /></button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                { label: c.rarity, color: rarityColor },
                { label: c.role, color: ROLE_COLORS[c.role || ""] || "#9e9e9e" },
                { label: c.affinity, color: AFFINITY_COLORS[c.affinity || ""] || "#9e9e9e" },
              ].filter(b => b.label).map(({ label, color }) => (
                <span key={label} className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${color}22`, color }}>{label}</span>
              ))}
            </div>
            <div className="flex gap-0.5 mt-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Star key={i} size={14} className={
                  i < uc.ascensionLevel ? "text-pink-400 fill-pink-400"
                  : i < uc.starRank ? "text-gold fill-gold" : "text-gray-700"
                } />
              ))}
              <span className="text-xs text-gray-500 ml-2">Lv.{uc.level}</span>
              {uc.blessingName && <span className="text-xs text-purple-400 ml-2">✦ {uc.blessingName} {uc.blessingLevel}</span>}
            </div>
            <div className="grid grid-cols-4 gap-1.5 mt-3">
              {[
                { label: "HP", value: finalStats.hp.toLocaleString(), color: "text-red-400" },
                { label: "ATK", value: finalStats.atk.toLocaleString(), color: "text-orange-400" },
                { label: "DEF", value: finalStats.def.toLocaleString(), color: "text-blue-400" },
                { label: "SPD", value: finalStats.spd, color: "text-green-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex flex-col items-center bg-surface-2 rounded-xl p-2">
                  <span className={`text-[9px] font-bold ${color}`}>{label}</span>
                  <span className="text-sm font-bold text-white mt-0.5">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border px-5">
          {(["stats", "gear", "skills"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-xs font-semibold capitalize border-b-2 -mb-px transition-colors ${
                tab === t ? "border-gold text-gold" : "border-transparent text-gray-400 hover:text-white"
              }`}>
              {t === "gear" ? `Gear (${gearCount}/9)` : t === "stats" ? "Stats" : "Skills"}
            </button>
          ))}
        </div>

        <div className="p-5 flex-1">
          {/* Stats */}
          {tab === "stats" && (
            <div>
              <p className="text-xs text-gray-500 mb-3">
                Final Stats — Lv.{uc.level} {uc.starRank}★
                {gearCount > 0 && <span className="text-gold ml-1">+ {gearCount} gear pieces</span>}
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {[
                  { label: "HP", value: finalStats.hp.toLocaleString(), color: "text-red-400" },
                  { label: "ATK", value: finalStats.atk.toLocaleString(), color: "text-orange-400" },
                  { label: "DEF", value: finalStats.def.toLocaleString(), color: "text-blue-400" },
                  { label: "SPD", value: finalStats.spd, color: "text-green-400" },
                  { label: "C.RATE", value: `${finalStats.critRate}%`, color: "text-yellow-400" },
                  { label: "C.DMG", value: `${finalStats.critDmg}%`, color: "text-yellow-300" },
                  { label: "RES", value: finalStats.resistance, color: "text-purple-400" },
                  { label: "ACC", value: finalStats.accuracy, color: "text-cyan-400" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-surface-2 rounded-xl p-2 text-center">
                    <p className={`text-[9px] font-bold ${color}`}>{label}</p>
                    <p className="text-sm font-bold text-white mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gear — read-only fitting room with hover tooltips */}
          {tab === "gear" && (
            <div className="flex flex-col items-center gap-5">
              <div className="flex items-center gap-4 sm:gap-8">
                <div className="flex flex-col gap-2">
                  {leftSlots.map((sd) => <GearSlot key={sd.slot} slotDef={sd} artifact={bySlot[sd.slot]} faction={c.faction} />)}
                </div>
                <div className="relative flex-shrink-0">
                  <div className="w-28 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-gold/40 bg-surface-2 shadow-xl">
                    {c.imageUrl ? (
                      <Image src={c.imageUrl} alt={c.name} fill className="object-cover object-top" unoptimized />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl font-display font-bold text-gold/20">{c.name[0]}</div>
                    )}
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-surface border border-gold/30 text-gold text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                    {gearCount}/9
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {rightSlots.map((sd) => <GearSlot key={sd.slot} slotDef={sd} artifact={bySlot[sd.slot]} faction={c.faction} />)}
                </div>
              </div>
              <div className="flex gap-2 mt-1">
                {accSlots.map((sd) => <GearSlot key={sd.slot} slotDef={sd} artifact={bySlot[sd.slot]} faction={c.faction} />)}
              </div>
            </div>
          )}

          {/* Skills */}
          {tab === "skills" && (
            <div className="space-y-3">
              {c.skills && c.skills.length > 0 ? c.skills.map((skill, i) => (
                <div key={i} className="bg-surface-2 rounded-xl p-3">
                  <p className="font-semibold text-gold text-sm">{skill.name}</p>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{skill.description}</p>
                </div>
              )) : <p className="text-gray-500 text-sm">No skill data available.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
