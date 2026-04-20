"use client";
import { useState, useEffect, useRef } from "react";import { useSession } from "next-auth/react";
import { SIM_MODES, calcSpeedTune, calcDamageVsTarget, type SimMode, type SpeedTuneResult, type DamageCalcResult } from "@/lib/simulator";
import { calcFinalStats } from "@/lib/utils";
import type { CombatResult } from "@/lib/combat-engine";
import { X, Play, BarChart3, Wand2, Crown, ChevronDown, ChevronUp, Info } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserChampion {
  id: number; starRank: number; ascensionLevel: number; level: number;
  champion: {
    id: number; name: string; role?: string | null; affinity?: string | null; imageUrl?: string | null;
    baseHp: number; baseAtk: number; baseDef: number; baseSpd: number;
    baseCritRate: number; baseCritDmg: number; baseResistance: number; baseAccuracy: number;
  };
  artifacts: any[];
}

function toSimStats(uc: UserChampion) {
  const c = uc.champion;
  return calcFinalStats(
    { baseHp: c.baseHp, baseAtk: c.baseAtk, baseDef: c.baseDef, baseSpd: c.baseSpd,
      baseCritRate: c.baseCritRate, baseCritDmg: c.baseCritDmg, baseResistance: c.baseResistance, baseAccuracy: c.baseAccuracy },
    uc.level, uc.starRank, uc.artifacts
  );
}

const CATEGORIES = ["Clan Content", "Dungeons", "Doom Tower", "Tools"];

// ─── Sim card ─────────────────────────────────────────────────────────────────

function SimCard({ mode, onClick }: { mode: SimMode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-border hover:border-gold/50 transition-all duration-300 text-left aspect-[4/3] flex flex-col justify-end"
      style={{ backgroundColor: `${mode.color}18` }}>
      <img src={mode.imageUrl} alt={mode.label}
        className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity duration-300" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <div className="relative z-10 p-4">
        <p className="font-display font-bold text-white text-sm leading-tight">{mode.label}</p>
        <p className="text-[10px] text-gray-400 mt-0.5 leading-tight line-clamp-2">{mode.desc}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
            style={{ backgroundColor: `${mode.color}33`, color: mode.color }}>{mode.category}</span>
          {mode.stages && <span className="text-[9px] text-gray-500">{mode.stages.length} stages</span>}
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-12 h-12 rounded-full bg-gold/20 border border-gold/50 flex items-center justify-center backdrop-blur-sm">
          <Play size={20} className="text-gold ml-0.5" />
        </div>
      </div>
    </button>
  );
}

// ─── Champion picker ──────────────────────────────────────────────────────────

function ChampionPicker({ roster, selected, onToggle, leaderId, onLeaderChange, max }: {
  roster: UserChampion[]; selected: number[]; onToggle: (id: number) => void;
  leaderId: number | null; onLeaderChange: (id: number) => void; max: number;
}) {
  const [search, setSearch] = useState("");
  const filtered = roster.filter((uc) => uc.champion.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs text-gray-400">Select Champions</label>
        <span className="text-xs text-gold">{selected.length}/{max}</span>
      </div>
      <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
        className="input text-xs mb-2 py-1.5" />
      <div className="space-y-1 max-h-52 overflow-y-auto pr-0.5">
        {filtered.map((uc) => {
          const isSelected = selected.includes(uc.id);
          const isLeader = leaderId === uc.id;
          const canSelect = isSelected || selected.length < max;
          const stats = toSimStats(uc);
          return (
            <div key={uc.id} className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border transition-all ${
              isSelected ? "border-gold/60 bg-gold/5" : "border-border bg-surface-2"
            }`}>
              <button onClick={() => canSelect && onToggle(uc.id)} disabled={!canSelect}
                className={`flex items-center gap-2 flex-1 text-left min-w-0 ${!canSelect && !isSelected ? "opacity-40 cursor-not-allowed" : ""}`}>
                <div className="w-6 h-6 rounded-full bg-surface flex-shrink-0 overflow-hidden border border-border">
                  {uc.champion.imageUrl && <img src={uc.champion.imageUrl} alt="" className="w-full h-full object-cover" />}
                </div>
                <span className="text-xs font-medium text-white truncate flex-1">{uc.champion.name}</span>
                <div className="flex gap-2 text-[9px] text-gray-500 flex-shrink-0">
                  <span className="text-green-400">{stats.spd}</span>
                  <span className="text-orange-400">{stats.atk.toLocaleString()}</span>
                </div>
              </button>
              {isSelected && (
                <button onClick={() => onLeaderChange(uc.id)} title="Set as leader (aura applies)"
                  className={`flex-shrink-0 p-0.5 rounded transition-colors ${isLeader ? "text-gold" : "text-gray-600 hover:text-gold"}`}>
                  <Crown size={12} />
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-xs text-gray-600 text-center py-3">No champions found</p>}
      </div>
      {selected.length > 0 && leaderId && (
        <p className="text-[10px] text-gray-500 mt-1.5 flex items-center gap-1">
          <Crown size={10} className="text-gold" />
          Leader: {roster.find((uc) => uc.id === leaderId)?.champion.name ?? "—"} (aura active)
        </p>
      )}
    </div>
  );
}

// ─── Combat log ───────────────────────────────────────────────────────────────

function CombatLog({ events, visible }: { events: CombatResult["events"]; visible: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [visible]);

  return (
    <div ref={ref} className="space-y-0.5 font-mono text-[10px] max-h-56 overflow-y-auto pr-1">
      {events.slice(0, visible).map((e, i) => (
        <div key={i} className={`flex gap-2 py-0.5 border-b border-border/20 ${
          e.actor === "Clan Boss" || e.actor === "Boss" || e.actor === "Hydra" ? "text-red-300"
          : e.actor === "Poison" || e.actor === "Burn" ? "text-purple-400"
          : e.action?.includes("fallen") ? "text-red-500 font-bold"
          : e.action?.includes("Shield broken") ? "text-yellow-400 font-bold"
          : e.debuffApplied ? "text-purple-300"
          : "text-gray-300"
        }`}>
          <span className="text-gray-600 w-7 flex-shrink-0">#{e.turn}</span>
          <span className="text-gray-400 w-20 truncate flex-shrink-0">{e.actor}</span>
          <span className="flex-1 truncate">{e.action}</span>
          {e.damage != null && e.damage > 0 && (
            <span className={`flex-shrink-0 ${e.isCrit ? "text-yellow-400 font-bold" : "text-white"}`}>
              -{e.damage.toLocaleString()}{e.isCrit ? "!" : ""}
            </span>
          )}
          {e.heal != null && e.heal > 0 && <span className="text-green-400 flex-shrink-0">+{e.heal.toLocaleString()}</span>}
          {e.bossHpPercent != null && <span className="text-gray-600 flex-shrink-0 w-8 text-right">{e.bossHpPercent}%</span>}
        </div>
      ))}
    </div>
  );
}

// ─── Results view ─────────────────────────────────────────────────────────────

function CombatResultView({ result, visibleEvents }: {
  result: CombatResult & { wildcardMode?: boolean; wildcardReasoning?: string[]; topTeams?: any[]; selectedChampions?: any[]; totalCombinations?: number; testedCombinations?: number };
  visibleEvents: number;
}) {
  const [showLog, setShowLog] = useState(true);
  const [showTeams, setShowTeams] = useState(true);
  const maxDmg = Math.max(...Object.values(result.damageByChampion ?? {}), 1);
  const fmt = (s: number) => s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <div className="space-y-4">
      {/* Wildcard header */}
      {result.wildcardMode && result.wildcardReasoning && (
        <div className="bg-gold/5 border border-gold/20 rounded-xl p-3">
          <p className="text-xs font-semibold text-gold mb-2 flex items-center gap-1.5">
            <Wand2 size={12} /> Wildcard — {result.testedCombinations} combinations tested
            {result.totalCombinations && result.totalCombinations > (result.testedCombinations ?? 0) && (
              <span className="text-gray-500 font-normal ml-1">(of {result.totalCombinations} possible)</span>
            )}
          </p>
          {result.selectedChampions && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {result.selectedChampions.map((c: any) => (
                <span key={c.id} className="text-[10px] bg-surface-2 px-2 py-0.5 rounded-full text-gray-300">
                  {c.name} <span className="text-gray-500">({c.role})</span>
                </span>
              ))}
            </div>
          )}
          <div className="space-y-0.5">
            {result.wildcardReasoning.map((r, i) => (
              <p key={i} className={`text-[10px] ${r.startsWith("✓") ? "text-green-400" : "text-gray-400"}`}>{r}</p>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Total Damage", value: `${(result.totalDamage / 1_000_000).toFixed(1)}M`, color: "text-gold" },
          { label: "Boss HP Left", value: result.bossKilled ? "KILLED ✓" : `${result.bossHpPercent}%`, color: result.bossKilled ? "text-green-400" : "text-red-400" },
          { label: "Turns / Time", value: `${result.totalTurns} / ${fmt((result as any).estimatedTimeSeconds ?? 0)}`, color: "text-white" },
          { label: "Survived", value: `${result.championsAlive}/${Object.keys(result.damageByChampion ?? {}).length}`, color: result.championsAlive === Object.keys(result.damageByChampion ?? {}).length ? "text-green-400" : "text-yellow-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-surface rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-wide">{label}</p>
            <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="space-y-1">
        {(result.summary ?? []).map((s, i) => (
          <p key={i} className={`text-xs ${s.startsWith("✓") ? "text-green-400" : s.startsWith("✗") ? "text-red-400" : "text-gray-300"}`}>{s}</p>
        ))}
      </div>

      {/* Top teams comparison */}
      {result.topTeams && result.topTeams.length > 1 && (
        <div>
          <button onClick={() => setShowTeams(!showTeams)}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors mb-2">
            {showTeams ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            Top {result.topTeams.length} Teams Compared
          </button>
          {showTeams && (
            <div className="space-y-2">
              {result.topTeams.map((team: any, i: number) => (
                <div key={i} className={`rounded-xl p-2.5 border text-xs ${i === 0 ? "border-gold/40 bg-gold/5" : "border-border bg-surface-2"}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-semibold ${i === 0 ? "text-gold" : "text-gray-300"}`}>#{i + 1}{i === 0 ? " ⭐ Best" : ""}</span>
                    <div className="flex gap-3 text-[10px] text-gray-400">
                      <span className={team.bossKilled ? "text-green-400" : "text-red-400"}>
                        {team.bossKilled ? "Boss killed" : `${100 - team.bossHpPercent}% dealt`}
                      </span>
                      <span>{team.championsAlive}/{team.champions.length} alive</span>
                      <span className="text-gray-500">{fmt(team.estimatedTimeSeconds)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {team.champions.map((c: any) => (
                      <span key={c.id} className="text-[9px] bg-surface px-1.5 py-0.5 rounded text-gray-400">{c.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Damage bars */}
      <div>
        <p className="text-xs text-gray-400 font-semibold mb-2">Damage by Champion</p>
        <div className="space-y-1.5">
          {Object.entries(result.damageByChampion ?? {}).sort((a, b) => b[1] - a[1]).map(([name, dmg]) => (
            <div key={name} className="flex items-center gap-2">
              <span className="text-xs text-white w-24 truncate flex-shrink-0">{name}</span>
              <div className="flex-1 bg-surface rounded-full h-2">
                <div className="bg-gold h-2 rounded-full" style={{ width: `${(dmg / maxDmg) * 100}%` }} />
              </div>
              <span className="text-xs text-gold font-bold w-14 text-right flex-shrink-0">{(dmg / 1_000_000).toFixed(2)}M</span>
            </div>
          ))}
        </div>
      </div>

      {/* Debuffs */}
      {Object.keys(result.debuffsApplied ?? {}).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(result.debuffsApplied ?? {}).map(([type, count]) => (
            <span key={type} className="text-[10px] bg-purple-900/30 border border-purple-800 text-purple-300 px-2 py-0.5 rounded-full">
              [{type}] ×{count}
            </span>
          ))}
        </div>
      )}

      {/* Combat log */}
      <div>
        <button onClick={() => setShowLog(!showLog)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors mb-2">
          {showLog ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          Combat Log ({result.events.length} events)
          <span className="text-[10px] text-gray-600 ml-1">{visibleEvents}/{result.events.length}</span>
        </button>
        {showLog && (
          <div className="bg-surface rounded-xl p-2 border border-border">
            <CombatLog events={result.events} visible={visibleEvents} />
          </div>
        )}
      </div>
    </div>
  );
}

function SpeedTuneView({ result }: { result: SpeedTuneResult }) {
  const maxT = Math.max(...result.champions.map((c) => c.turnsIn50), 1);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Boss SPD", value: result.bossSpd, color: "text-white" },
          { label: "Boss Turns/50", value: result.bossTurnsIn50, color: "text-red-400" },
          { label: "Team/Boss Turn", value: result.teamTurnsPerBossTurn, color: "text-gold" },
          { label: "Balanced?", value: result.isBalanced ? "YES" : "NO", color: result.isBalanced ? "text-green-400" : "text-yellow-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-surface rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase">{label}</p>
            <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {result.champions.map((c) => (
          <div key={c.name} className="flex items-center gap-2">
            <span className="text-xs text-white w-24 truncate flex-shrink-0">{c.name}</span>
            <span className="text-[10px] text-gray-500 w-12 flex-shrink-0">{c.spd} SPD</span>
            <div className="flex-1 bg-surface rounded-full h-2">
              <div className="bg-gold h-2 rounded-full" style={{ width: `${(c.turnsIn50 / maxT) * 100}%` }} />
            </div>
            <span className="text-xs text-gold font-bold w-14 text-right flex-shrink-0">{c.turnsIn50} turns</span>
            <span className="text-[9px] text-gray-500 w-10 text-right flex-shrink-0">{c.ratio}x</span>
          </div>
        ))}
      </div>
      <p className={`text-xs font-medium ${result.isBalanced ? "text-green-400" : "text-yellow-400"}`}>{result.recommendation}</p>
    </div>
  );
}

function DamageCalcView({ result }: { result: DamageCalcResult }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Normal Hit", value: result.normalHit.toLocaleString(), color: "text-white" },
          { label: "Crit Hit", value: result.critHit.toLocaleString(), color: "text-yellow-400" },
          { label: "Avg Damage", value: result.avgDmg.toLocaleString(), color: "text-gold" },
          { label: "% of HP", value: `${result.percentOfHp}%`, color: result.percentOfHp >= 100 ? "text-green-400" : result.percentOfHp >= 50 ? "text-yellow-400" : "text-red-400" },
          { label: "Hits to Kill", value: result.hitsToKill, color: "text-white" },
          { label: "Crits to Kill", value: result.critsToKill, color: "text-yellow-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-surface rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase">{label}</p>
            <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
          </div>
        ))}
      </div>
      {result.affinityMod !== 1 && (
        <p className={`text-xs ${result.affinityMod > 1 ? "text-green-400" : "text-red-400"}`}>
          {result.affinityMod > 1 ? "✓ Affinity advantage (+15%)" : "✗ Affinity disadvantage (-15%)"}
        </p>
      )}
    </div>
  );
}

// ─── Simulation modal ─────────────────────────────────────────────────────────

function SimModal({ mode, roster, onClose }: { mode: SimMode; roster: UserChampion[]; onClose: () => void }) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [leaderId, setLeaderId] = useState<number | null>(null);
  const [stage, setStage] = useState<string | number>(mode.stages?.[0]?.value ?? "");
  const [bossSpd, setBossSpd] = useState(100);
  const [targetDef, setTargetDef] = useState(3000);
  const [targetHp, setTargetHp] = useState(60_000_000);
  const [skillMult, setSkillMult] = useState(4.5);
  const [wildcard, setWildcard] = useState(false);

  // Single fight state
  const [combatResult, setCombatResult] = useState<any | null>(null);
  const [simpleResult, setSimpleResult] = useState<SpeedTuneResult | DamageCalcResult | null>(null);
  const [running, setRunning] = useState(false);
  const [visibleEvents, setVisibleEvents] = useState(0);
  const [phase, setPhase] = useState<"idle" | "simulating" | "playing" | "done">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Wildcard sequential playback state
  const [allFights, setAllFights] = useState<any[]>([]);
  const [currentFightIdx, setCurrentFightIdx] = useState(0);
  const [fightsDone, setFightsDone] = useState(false);
  const [wildcardSummary, setWildcardSummary] = useState<any>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isCombatMode = !["speedTune", "damageCalc"].includes(mode.id);

  const reset = () => {
    setCombatResult(null); setSimpleResult(null); setPhase("idle"); setErrorMsg(null);
    setAllFights([]); setCurrentFightIdx(0); setFightsDone(false); setWildcardSummary(null);
    setVisibleEvents(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const toggleChampion = (id: number) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (!next.includes(leaderId ?? -1)) setLeaderId(next[0] ?? null);
      return next;
    });
    reset();
  };

  // Animate a single fight's events
  // Animate a single fight's events — just show all immediately after 2s delay
  const animateFight = (events: any[], onComplete: () => void) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setVisibleEvents(0);
    // Show all events at once after the 2s loading animation
    intervalRef.current = setTimeout(() => {
      setVisibleEvents(events.length);
      onComplete();
    }, 100) as any;
  };

  // Play fights sequentially for wildcard
  const playFightsSequentially = (fights: any[], fullData: any) => {
    setAllFights(fights);
    setCurrentFightIdx(0);
    setFightsDone(false);
    setPhase("playing");

    const playFight = (idx: number) => {
      if (idx >= fights.length) {
        setFightsDone(true);
        setWildcardSummary(fullData);
        setPhase("done");
        return;
      }
      setCurrentFightIdx(idx);
      setCombatResult(fights[idx]);
      animateFight(fights[idx].events ?? [], () => {
        // Pause 0.5s between fights
        setTimeout(() => playFight(idx + 1), 500);
      });
    };

    playFight(0);
  };

  const runSim = async () => {
    if (!wildcard && selectedIds.length === 0) return;
    reset();

    if (mode.id === "speedTune") {
      const selected = roster.filter((uc) => selectedIds.includes(uc.id));
      setSimpleResult(calcSpeedTune(selected.map((uc) => ({ name: uc.champion.name, spd: toSimStats(uc).spd })), bossSpd));
      setPhase("done"); return;
    }
    if (mode.id === "damageCalc") {
      const uc = roster.find((u) => selectedIds.includes(u.id));
      if (!uc) return;
      const s = toSimStats(uc);
      setSimpleResult(calcDamageVsTarget(
        { id: uc.id, name: uc.champion.name, hp: s.hp, atk: s.atk, def: s.def, spd: s.spd,
          critRate: s.critRate, critDmg: s.critDmg, resistance: s.resistance, accuracy: s.accuracy,
          affinity: uc.champion.affinity, role: uc.champion.role },
        targetDef, targetHp, skillMult
      ));
      setPhase("done"); return;
    }

    setRunning(true); setPhase("simulating");

    try {
      // Run API and 2-second loading animation in parallel — show results when both done
      const [res] = await Promise.all([
        fetch("/api/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ modeId: mode.id, stage, championIds: selectedIds, wildcard, leaderId }),
        }),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
      const data = await (res as Response).json();

      if (!(res as Response).ok || data.error) {
        setErrorMsg(data.error ?? `Server error (${(res as Response).status})`);
        setPhase("idle");
        setRunning(false);
        return;
      }

      if (wildcard && data.allFights?.length > 0) {
        // Show all fights at once — no sequential animation
        setAllFights(data.allFights);
        setCurrentFightIdx(0);
        setCombatResult(data.allFights[0]);
        setVisibleEvents(data.allFights[0]?.events?.length ?? 0);
        setFightsDone(true);
        setWildcardSummary(data);
        setPhase("done");
      } else {
        // Single fight — show all events immediately
        setCombatResult(data);
        setVisibleEvents(data.events?.length ?? 0);
        setPhase("done");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Simulation failed");
      setPhase("idle");
    }
    setRunning(false);
  };

  const currentFight = allFights[currentFightIdx];
  const fmt = (s: number) => s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <div className="fixed inset-0 z-50 flex bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative w-full h-full bg-surface flex flex-col overflow-hidden"
        style={{ borderTopColor: mode.color, borderTopWidth: 3 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="relative flex-shrink-0 border-b border-border/50">
          <img src={mode.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface" />
          <div className="relative z-10 flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 flex-shrink-0" style={{ borderColor: mode.color }}>
                <img src={mode.imageUrl} alt={mode.label} className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold" style={{ color: mode.color }}>{mode.label}</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: `${mode.color}33`, color: mode.color }}>{mode.category}</span>
                  <p className="text-xs text-gray-500">{mode.desc}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Fight progress for wildcard */}
              {wildcard && allFights.length > 0 && (
                <div className="text-xs text-gray-400">
                  Fight {Math.min(currentFightIdx + 1, allFights.length)}/{allFights.length}
                  {fightsDone && <span className="text-green-400 ml-2">✓ Complete</span>}
                </div>
              )}
              <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors p-1">
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: config panel */}
          <div className="w-72 flex-shrink-0 border-r border-border overflow-y-auto p-4 space-y-4">
            {mode.stages && mode.stages.length > 0 && (
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  {mode.category === "Clan Content" ? "Difficulty" : mode.category === "Doom Tower" ? "Floor" : "Stage"}
                </label>
                <select className="select text-sm" value={stage}
                  onChange={(e) => { setStage(e.target.value); reset(); }}>
                  {mode.stages.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            )}
            {mode.id === "speedTune" && (
              <div>
                <label className="block text-xs text-gray-400 mb-1">Boss Speed</label>
                <input type="number" className="input text-sm" value={bossSpd} min={50} max={300}
                  onChange={(e) => setBossSpd(Number(e.target.value))} />
              </div>
            )}
            {mode.id === "damageCalc" && (
              <div className="space-y-3">
                <div><label className="block text-xs text-gray-400 mb-1">Target DEF</label>
                  <input type="number" className="input text-sm" value={targetDef} onChange={(e) => setTargetDef(Number(e.target.value))} /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Target HP</label>
                  <input type="number" className="input text-sm" value={targetHp} onChange={(e) => setTargetHp(Number(e.target.value))} /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Skill Multiplier</label>
                  <input type="number" step="0.1" className="input text-sm" value={skillMult} onChange={(e) => setSkillMult(Number(e.target.value))} /></div>
              </div>
            )}

            {isCombatMode && roster.length > mode.maxChampions && (
              <button onClick={() => { setWildcard(!wildcard); setSelectedIds([]); reset(); }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                  wildcard ? "border-gold bg-gold/10 text-gold" : "border-border bg-surface-2 text-gray-400 hover:border-gold/40"
                }`}>
                <Wand2 size={14} />
                <div className="text-left">
                  <p className="font-semibold text-xs">{wildcard ? "Wildcard ON" : "Wildcard Mode"}</p>
                  <p className="text-[10px] opacity-70">Simulate every team combo</p>
                </div>
              </button>
            )}

            {!wildcard && (
              roster.length > 0
                ? <ChampionPicker roster={roster} selected={selectedIds} onToggle={toggleChampion}
                    leaderId={leaderId} onLeaderChange={setLeaderId} max={mode.maxChampions} />
                : <div className="text-center py-4 bg-surface-2 rounded-xl">
                    <p className="text-gray-500 text-xs"><a href="/login" className="text-gold hover:underline">Log in</a> to use your roster</p>
                  </div>
            )}

            {wildcard && (
              <div className="bg-gold/5 border border-gold/20 rounded-xl p-3">
                <Wand2 size={16} className="text-gold mb-1" />
                <p className="text-xs text-gold font-semibold mb-1">Wildcard Mode</p>
                <p className="text-[10px] text-gray-400">
                  Simulates every possible {mode.maxChampions}-man team from your {roster.length} champions.
                  Each fight plays out in order. Best team shown at the end.
                </p>
              </div>
            )}

            <button onClick={runSim}
              disabled={(!wildcard && selectedIds.length === 0) || running || phase === "playing"}
              className="btn-gold w-full flex items-center justify-center gap-2 py-2.5 disabled:opacity-40 text-sm">
              {running ? (
                <><span className="w-3.5 h-3.5 border-2 border-background/40 border-t-background rounded-full animate-spin" />Simulating...</>
              ) : wildcard ? (
                <><Wand2 size={14} />Simulate All Teams</>
              ) : (
                <><Play size={14} />{isCombatMode ? "Run Simulation" : "Calculate"}</>
              )}
            </button>

            {isCombatMode && (
              <div className="bg-surface-2 rounded-xl p-3 border border-border">
                <p className="text-[9px] text-gray-500 font-semibold uppercase tracking-wide mb-1.5">Engine includes</p>
                <div className="text-[9px] text-gray-600 space-y-0.5">
                  <p>✓ TM fills at SPD/100 per tick</p>
                  <p>✓ Real skill cooldowns (A1/A2/A3)</p>
                  <p>✓ Full gear stats applied</p>
                  <p>✓ Leader aura applied to team</p>
                  <p>✓ Poison/Burn/Weaken/DEF Down</p>
                  <p>✓ Lifesteal healing</p>
                  <p>✓ Boss rotation mechanics</p>
                  <p>✓ Champions die if HP reaches 0</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: results area */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {phase === "idle" && (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <BarChart3 size={40} className="text-gray-700 mb-3" />
                <p className="text-gray-400 text-base">Configure your team and run the simulation</p>
                {isCombatMode && <p className="text-gray-600 text-sm mt-1">Turn-by-turn combat with real skill rotations, gear & auras</p>}
                {errorMsg && (
                  <div className="mt-4 px-4 py-3 bg-red-900/40 border border-red-700/50 rounded-lg text-red-400 text-sm max-w-sm">
                    {errorMsg}
                  </div>
                )}
              </div>
            )}

            {phase === "simulating" && (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                {/* Boss image backdrop */}
                <div className="relative mb-8">
                  <img src={mode.imageUrl} alt="" className="w-32 h-32 object-cover rounded-2xl opacity-40" />
                  <div className="absolute inset-0 rounded-2xl border-2 animate-pulse" style={{ borderColor: mode.color }} />
                </div>
                {/* Animated progress bar */}
                <div className="w-64 bg-surface rounded-full h-1.5 mb-4 overflow-hidden">
                  <div
                    className="h-1.5 rounded-full animate-[loading_2s_ease-in-out_forwards]"
                    style={{ backgroundColor: mode.color }}
                  />
                </div>
                <p className="font-display text-lg font-bold mb-1" style={{ color: mode.color }}>
                  Simulating...
                </p>
                <p className="text-gray-500 text-sm">
                  {wildcard ? `Testing all team combinations` : `Running turn-by-turn fight engine`}
                </p>
                <style>{`
                  @keyframes loading {
                    0% { width: 0%; }
                    30% { width: 40%; }
                    70% { width: 75%; }
                    90% { width: 90%; }
                    100% { width: 100%; }
                  }
                `}</style>
              </div>
            )}

            {(phase === "playing" || phase === "done") && (
              <div className="flex flex-col h-full overflow-hidden">
                {/* Fight tabs for wildcard */}
                {allFights.length > 1 && (
                  <div className="flex-shrink-0 border-b border-border px-4 py-2 flex items-center gap-2 overflow-x-auto">
                    {allFights.map((f, i) => (
                      <button key={i} onClick={() => { setCurrentFightIdx(i); setCombatResult(f); setVisibleEvents(f.events?.length ?? 0); }}
                        className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs transition-all ${
                          currentFightIdx === i && !fightsDone
                            ? "bg-gold/10 border border-gold text-gold"
                            : "bg-surface-2 border border-border text-gray-400 hover:border-gold/40"
                        }`}>
                        <span className={f.bossKilled ? "text-green-400" : "text-red-400"}>
                          {f.bossKilled ? "✓" : "✗"}
                        </span>
                        #{i + 1}
                        <span className="text-gray-600">{f.champions?.map((c: any) => c.name[0]).join("")}</span>
                      </button>
                    ))}
                    {fightsDone && (
                      <button onClick={() => { setCurrentFightIdx(-1); setCombatResult(null); }}
                        className={`flex-shrink-0 px-3 py-1 rounded-lg text-xs border transition-all ${
                          currentFightIdx === -1 ? "bg-gold/10 border-gold text-gold" : "bg-surface-2 border-border text-gray-400 hover:border-gold/40"
                        }`}>
                        ⭐ Summary
                      </button>
                    )}
                  </div>
                )}

                {/* Main content area */}
                <div className="flex-1 overflow-y-auto p-5">
                  {/* Wildcard summary view */}
                  {fightsDone && currentFightIdx === -1 && wildcardSummary && (
                    <div className="space-y-6">
                      {/* Best team showcase */}
                      {wildcardSummary.bestTeamDetails?.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-xl">⭐</span>
                            <h3 className="font-display text-lg font-bold text-gold">Best Team</h3>
                            <span className="text-xs text-gray-500 ml-1">
                              {wildcardSummary.testedCombinations} combinations tested
                            </span>
                          </div>

                          {/* Champion cards with full details */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
                            {wildcardSummary.bestTeamDetails.map((champ: any, i: number) => {
                              const qColors: Record<string, string> = { Common: "#9e9e9e", Uncommon: "#4caf50", Rare: "#2196f3", Epic: "#9c27b0", Legendary: "#ff9800" };
                              const rarityColor = qColors[champ.rarity ?? ""] ?? "#9e9e9e";
                              const equippedSets = [...new Set((champ.artifacts ?? []).filter((a: any) => a.setName).map((a: any) => a.setName as string))];
                              return (
                                <div key={champ.id} className="bg-surface-2 rounded-xl overflow-hidden border"
                                  style={{ borderTopColor: rarityColor, borderTopWidth: 2, borderColor: "#2a2a3a" }}>
                                  {/* Portrait */}
                                  <div className="relative aspect-square bg-surface">
                                    {champ.imageUrl ? (
                                      <img src={champ.imageUrl} alt={champ.name} className="w-full h-full object-cover object-top" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-3xl font-display font-bold"
                                        style={{ color: rarityColor }}>{champ.name[0]}</div>
                                    )}
                                    {/* Role badge */}
                                    <div className="absolute top-1 left-1 text-[9px] font-bold px-1 py-0.5 rounded"
                                      style={{ backgroundColor: "#00000099", color: rarityColor }}>{champ.role}</div>
                                    {/* Leader crown */}
                                    {i === 0 && (
                                      <div className="absolute top-1 right-1 text-sm">👑</div>
                                    )}
                                  </div>

                                  {/* Info */}
                                  <div className="p-2 space-y-1.5">
                                    <p className="text-xs font-bold truncate" style={{ color: rarityColor }}>{champ.name}</p>
                                    <p className="text-[9px] text-gray-500">{champ.faction}</p>

                                    {/* Stars */}
                                    <div className="flex gap-0.5">
                                      {Array.from({ length: 6 }).map((_, si) => (
                                        <span key={si} className={`text-[8px] ${
                                          si < champ.ascensionLevel ? "text-pink-400" : si < champ.starRank ? "text-gold" : "text-gray-700"
                                        }`}>★</span>
                                      ))}
                                      <span className="text-[8px] text-gray-500 ml-1">Lv.{champ.level}</span>
                                    </div>

                                    {/* Key stats */}
                                    <div className="grid grid-cols-2 gap-x-1 text-[8px]">
                                      <span><span className="text-red-400">HP </span><span className="text-white">{(champ.hp / 1000).toFixed(0)}k</span></span>
                                      <span><span className="text-orange-400">ATK </span><span className="text-white">{champ.atk.toLocaleString()}</span></span>
                                      <span><span className="text-blue-400">DEF </span><span className="text-white">{champ.def.toLocaleString()}</span></span>
                                      <span><span className="text-green-400">SPD </span><span className="text-white">{champ.spd}</span></span>
                                    </div>

                                    {/* Damage contribution */}
                                    <div className="pt-1 border-t border-border">
                                      <p className="text-[9px] text-gray-500">Damage dealt</p>
                                      <p className="text-xs font-bold text-gold">{(champ.damageDealt / 1_000_000).toFixed(2)}M</p>
                                    </div>

                                    {/* Gear sets */}
                                    {equippedSets.length > 0 && (
                                      <div className="flex flex-wrap gap-1">
                                        {equippedSets.slice(0, 3).map((s, i) => (
                                          <span key={i} className="text-[8px] bg-surface px-1 py-0.5 rounded text-gray-400">{String(s)}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Best team fight summary */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                            {[
                              { label: "Total Damage", value: `${(wildcardSummary.totalDamage / 1_000_000).toFixed(1)}M`, color: "text-gold" },
                              { label: "Boss Result", value: wildcardSummary.bossKilled ? "KILLED ✓" : `${wildcardSummary.bossHpPercent}% HP left`, color: wildcardSummary.bossKilled ? "text-green-400" : "text-red-400" },
                              { label: "Turns", value: wildcardSummary.totalTurns, color: "text-white" },
                              { label: "Survived", value: `${wildcardSummary.championsAlive}/${wildcardSummary.bestTeamDetails?.length ?? 5}`, color: wildcardSummary.championsAlive === wildcardSummary.bestTeamDetails?.length ? "text-green-400" : "text-yellow-400" },
                            ].map(({ label, value, color }) => (
                              <div key={label} className="bg-surface rounded-xl p-2.5 text-center">
                                <p className="text-[9px] text-gray-500 uppercase">{label}</p>
                                <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* All teams ranked */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-300 mb-3">All Teams Ranked</h4>
                        <div className="space-y-2">
                          {wildcardSummary.topTeams?.map((team: any, i: number) => (
                            <div key={i}
                              className={`rounded-xl p-3 border cursor-pointer transition-all ${
                                i === 0 ? "border-gold/50 bg-gold/5" : "border-border bg-surface-2 hover:border-gold/30"
                              }`}
                              onClick={() => { setCurrentFightIdx(i); setCombatResult(allFights[i]); setVisibleEvents(allFights[i]?.events?.length ?? 0); }}>
                              <div className="flex items-center justify-between mb-2">
                                <span className={`font-display font-bold text-sm ${i === 0 ? "text-gold" : "text-gray-300"}`}>
                                  #{i + 1} {i === 0 ? "⭐ Best" : ""}
                                </span>
                                <div className="flex gap-3 text-xs text-gray-400">
                                  <span className={team.bossKilled ? "text-green-400 font-semibold" : "text-red-400"}>
                                    {team.bossKilled ? "Boss Killed" : `${100 - team.bossHpPercent}% dealt`}
                                  </span>
                                  <span>{(team.totalDamage / 1_000_000).toFixed(1)}M</span>
                                  <span>{team.championsAlive}/{team.champions?.length} alive</span>
                                  <span className="text-gray-500">{fmt(team.estimatedTimeSeconds)}</span>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {team.champions?.map((c: any) => (
                                  <span key={c.id} className="text-[10px] bg-surface px-2 py-0.5 rounded-full text-gray-400">{c.name}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Current fight view */}
                  {combatResult && currentFightIdx >= 0 && (
                    <div className="space-y-4">
                      {/* Fight header for wildcard */}
                      {allFights.length > 1 && currentFight && (
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-white">
                              Fight #{currentFightIdx + 1}
                              {fightsDone && currentFightIdx === 0 && <span className="text-gold ml-2">⭐ Best Team</span>}
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {currentFight.champions?.map((c: any) => (
                                <span key={c.id} className="text-[10px] bg-surface-2 px-2 py-0.5 rounded-full text-gray-400">{c.name}</span>
                              ))}
                            </div>
                          </div>
                          {!fightsDone && (
                            <button onClick={() => {
                              if (intervalRef.current) clearInterval(intervalRef.current);
                              setVisibleEvents(combatResult.events?.length ?? 0);
                            }} className="text-xs text-gray-500 hover:text-gold transition-colors">⏩ Skip fight</button>
                          )}
                        </div>
                      )}

                      {/* Progress bar */}
                      {visibleEvents < (combatResult.events?.length ?? 0) && (
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-surface rounded-full h-1.5">
                            <div className="bg-gold h-1.5 rounded-full transition-all duration-100"
                              style={{ width: `${(visibleEvents / Math.max(1, combatResult.events?.length ?? 1)) * 100}%` }} />
                          </div>
                          <button onClick={() => setVisibleEvents(combatResult.events?.length ?? 0)}
                            className="text-[10px] text-gray-500 hover:text-gold transition-colors whitespace-nowrap">⏩ Skip</button>
                        </div>
                      )}

                      <CombatResultView result={combatResult} visibleEvents={visibleEvents} />
                    </div>
                  )}

                  {/* Simple tool results */}
                  {phase === "done" && simpleResult && (
                    mode.id === "speedTune"
                      ? <SpeedTuneView result={simpleResult as SpeedTuneResult} />
                      : <DamageCalcView result={simpleResult as DamageCalcResult} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SimulatorPage() {
  const { data: session, status } = useSession();
  const [roster, setRoster] = useState<UserChampion[]>([]);
  const [activeMode, setActiveMode] = useState<SimMode | null>(null);

  useEffect(() => {
    if (status === "authenticated") fetch("/api/user/champions").then((r) => r.json()).then(setRoster);
  }, [status]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gold mb-2">Combat Simulator</h1>
        <p className="text-gray-400 text-sm">
          Click any content to open the simulator. Full turn-by-turn combat engine — gear, auras, skills, boss rotations.
        </p>
      </div>

      {CATEGORIES.map((cat) => {
        const modes = SIM_MODES.filter((m) => m.category === cat);
        if (modes.length === 0) return null;
        return (
          <div key={cat} className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">{cat}</p>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {modes.map((mode) => (
                <SimCard key={mode.id} mode={mode} onClick={() => setActiveMode(mode)} />
              ))}
            </div>
          </div>
        );
      })}

      {activeMode && (
        <SimModal mode={activeMode} roster={roster} onClose={() => setActiveMode(null)} />
      )}
    </div>
  );
}
