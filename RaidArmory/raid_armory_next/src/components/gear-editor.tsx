"use client";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ARTIFACT_SLOTS,
  ARTIFACT_SETS,
  ARTIFACT_QUALITIES,
  STAT_NAMES,
  MAIN_STAT_MAX,
  scaleMainStat,
  getArtifactImageUrl,
  getAccessoryImageUrl,
  type Artifact,
} from "@/lib/utils";
import { Trash2, Check, ArrowLeft } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const QUALITY_COLORS: Record<string, string> = {
  Normal:    "#9e9e9e",
  Magic:     "#4caf50",
  Rare:      "#2196f3",
  Epic:      "#9c27b0",
  Legendary: "#ff9800",
};

const LEFT_SLOTS  = [1, 2, 3];
const RIGHT_SLOTS = [4, 5, 6];
const ACC_SLOTS   = [7, 8, 9];

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  artifacts: Artifact[];
  championImageUrl?: string | null;
  championName?: string;
  championFaction?: string | null;
  onSave: (artifact: Artifact) => Promise<void>;
  onDelete: (slot: number) => Promise<void>;
}

// ─── Image helpers ────────────────────────────────────────────────────────────

function ArtifactImg({
  setName, slotKey, slotNum, faction, size = 40,
}: {
  setName?: string | null;
  slotKey?: string | null;
  slotNum?: number;
  faction?: string | null;
  size?: number;
}) {
  const [err, setErr] = useState(false);
  const isAcc = slotNum != null && slotNum >= 7;
  const url = err ? null
    : isAcc ? getAccessoryImageUrl(slotNum!, faction)
    : setName ? getArtifactImageUrl(setName, slotKey ?? null)
    : null;
  if (!url) return null;
  return (
    <Image src={url} alt={setName ?? "accessory"} width={size} height={size}
      className="object-contain drop-shadow-md" unoptimized onError={() => setErr(true)} />
  );
}

// ─── Portal popover — renders at document.body level ─────────────────────────

function PortalPopover({
  anchorRef,
  preferLeft,
  preferUp,
  children,
  onClose,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  preferLeft: boolean;
  preferUp: boolean;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  // Calculate position from the anchor button's bounding rect
  useEffect(() => {
    const btn = anchorRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const popW = 320;
    const popH = 480; // estimated max height

    let left = preferLeft
      ? r.left - popW - 8
      : r.right + 8;
    let top = preferUp
      ? r.bottom - popH
      : r.top;

    // Clamp to viewport
    left = Math.max(8, Math.min(left, window.innerWidth - popW - 8));
    top  = Math.max(8, Math.min(top,  window.innerHeight - popH - 8));

    setPos({ top, left });
  }, [anchorRef, preferLeft, preferUp]);

  // Click-outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const btn = anchorRef.current;
      if (
        popRef.current && !popRef.current.contains(e.target as Node) &&
        btn && !btn.contains(e.target as Node)
      ) onClose();
    };
    const t = setTimeout(() => document.addEventListener("mousedown", handler), 50);
    return () => { clearTimeout(t); document.removeEventListener("mousedown", handler); };
  }, [onClose, anchorRef]);

  if (!pos) return null;

  return createPortal(
    <div
      ref={popRef}
      style={{ position: "fixed", top: pos.top, left: pos.left, width: 320, zIndex: 9999 }}
      className="bg-surface border border-gold/30 rounded-2xl shadow-2xl shadow-black/80"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body
  );
}

// ─── Slot button ──────────────────────────────────────────────────────────────

function SlotButton({
  slotDef, artifact, isActive, onClick, btnRef, faction,
}: {
  slotDef: (typeof ARTIFACT_SLOTS)[number];
  artifact?: Artifact;
  isActive: boolean;
  onClick: () => void;
  btnRef: React.RefObject<HTMLButtonElement | null>;
  faction?: string | null;
}) {
  const qColor = artifact?.quality ? QUALITY_COLORS[artifact.quality] ?? "#444" : "#444";
  const filled = !!artifact?.mainStat;
  const slotKey = (slotDef as any).slotKey ?? null;

  return (
    <button
      ref={btnRef as React.RefObject<HTMLButtonElement>}
      onClick={onClick}
      title={slotDef.label}
      className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 transition-all duration-150
        w-16 h-20 sm:w-[72px] sm:h-[88px]
        ${isActive
          ? "border-gold bg-gold/10 shadow-lg shadow-gold/20 scale-105"
          : filled
          ? "bg-surface-2 hover:border-gold/60 hover:scale-105"
          : "border-dashed border-border bg-surface-2/40 hover:border-gold/40 hover:scale-105"
        }`}
      style={filled && !isActive ? { borderColor: qColor } : {}}
    >
      <div className="w-9 h-9 flex items-center justify-center">
        {filled
          ? <ArtifactImg setName={artifact?.setName} slotKey={slotKey} slotNum={slotDef.slot} faction={faction} size={36} />
          : <span className="text-xl opacity-25">{slotDef.icon}</span>
        }
      </div>
      <span className="text-[9px] text-gray-400 font-medium leading-none">{slotDef.label}</span>
      {filled && artifact?.artifactLevel != null && (
        <span className="absolute top-0.5 right-0.5 text-[8px] font-bold px-1 rounded"
          style={{ backgroundColor: `${qColor}33`, color: qColor }}>
          +{artifact.artifactLevel}
        </span>
      )}
    </button>
  );
}

// ─── Set picker (artifacts only, slots 1-6) ───────────────────────────────────

function SetPicker({
  slotDef, current, onSelect,
}: {
  slotDef: (typeof ARTIFACT_SLOTS)[number];
  current?: Artifact;
  onSelect: (s: string) => void;
}) {
  const slotKey = (slotDef as any).slotKey ?? null;
  return (
    <div className="p-3">
      <p className="text-xs text-gray-400 mb-2">
        <span className="text-gold font-semibold">{slotDef.label}</span> — choose a set
      </p>
      <div className="grid grid-cols-4 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
        {ARTIFACT_SETS.map((setName) => {
          const equipped = current?.setName === setName;
          return (
            <button key={setName} onClick={() => onSelect(setName)} title={setName}
              className={`relative flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all
                ${equipped ? "border-gold bg-gold/10" : "border-border bg-surface-2 hover:border-gold/40 hover:scale-105"}`}>
              <div className="w-9 h-9 flex items-center justify-center">
                <ArtifactImg setName={setName} slotKey={slotKey} size={36} />
              </div>
              <span className="text-[8px] text-gray-300 text-center leading-tight line-clamp-2 w-full">{setName}</span>
              {equipped && <Check size={8} className="absolute top-0.5 right-0.5 text-gold" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Stat editor ─────────────────────────────────────────────────────────────

function StatEditor({
  slotDef, form, onChange, onSave, onDelete, onBack, saving, faction, showBack,
}: {
  slotDef: (typeof ARTIFACT_SLOTS)[number];
  form: Artifact;
  onChange: (a: Artifact) => void;
  onSave: () => void;
  onDelete: () => void;
  onBack: () => void;
  saving: boolean;
  faction?: string | null;
  showBack: boolean;
}) {
  const set = (k: keyof Artifact, v: any) => onChange({ ...form, [k]: v });
  const qColor = form.quality ? QUALITY_COLORS[form.quality] ?? "#555" : "#555";
  const slotKey = (slotDef as any).slotKey ?? null;
  const isAcc = slotDef.slot >= 7;

  const autoMainVal = form.mainStat && form.artifactLevel != null
    ? scaleMainStat(MAIN_STAT_MAX[form.mainStat as keyof typeof MAIN_STAT_MAX] ?? 0, form.artifactLevel)
    : null;

  const substats: Array<[keyof Artifact, keyof Artifact]> = [
    ["substat1Name", "substat1Value"],
    ["substat2Name", "substat2Value"],
    ["substat3Name", "substat3Value"],
    ["substat4Name", "substat4Value"],
  ];

  return (
    <div className="p-3 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        {showBack && (
          <button onClick={onBack} className="text-gray-500 hover:text-gold transition-colors flex-shrink-0">
            <ArrowLeft size={14} />
          </button>
        )}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center">
            <ArtifactImg
              setName={isAcc ? undefined : form.setName}
              slotKey={slotKey}
              slotNum={slotDef.slot}
              faction={faction}
              size={32}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate" style={{ color: qColor }}>
              {isAcc ? slotDef.label : `${form.setName ?? "—"} ${slotDef.label}`}
            </p>
            {isAcc && faction && (
              <p className="text-[10px] text-gray-500">{faction}</p>
            )}
          </div>
        </div>
      </div>

      {/* Quality + Level */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Quality</label>
          <select className="select text-xs py-1" value={form.quality ?? ""}
            onChange={(e) => set("quality", e.target.value || null)}
            style={{ borderColor: qColor }}>
            <option value="">— Quality —</option>
            {ARTIFACT_QUALITIES.map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Level (0–16)</label>
          <input type="number" min={0} max={16} className="input text-xs py-1"
            value={form.artifactLevel ?? 0}
            onChange={(e) => set("artifactLevel", Math.min(16, Math.max(0, Number(e.target.value))))} />
        </div>
      </div>

      {/* Main stat */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Main Stat</label>
          <select className="select text-xs py-1" value={form.mainStat ?? ""}
            onChange={(e) => set("mainStat", e.target.value || null)}>
            <option value="">— Stat —</option>
            {slotDef.mainOnly.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">
            Value {autoMainVal != null && <span className="text-gray-600">(auto: {autoMainVal})</span>}
          </label>
          <input type="number" className="input text-xs py-1"
            placeholder={autoMainVal != null ? String(autoMainVal) : ""}
            value={form.mainStatValue ?? ""}
            onChange={(e) => set("mainStatValue", e.target.value === "" ? null : Number(e.target.value))} />
        </div>
      </div>

      {/* Substats */}
      <div className="space-y-1.5">
        <label className="block text-[10px] text-gray-400">Substats</label>
        {substats.map(([nk, vk], i) => (
          <div key={i} className="grid grid-cols-2 gap-1.5">
            <select className="select text-[10px] py-1" value={(form[nk] as string) ?? ""}
              onChange={(e) => set(nk, e.target.value || null)}>
              <option value="">Sub {i + 1}</option>
              {STAT_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="number" className="input text-[10px] py-1" placeholder="Value"
              value={(form[vk] as number) ?? ""}
              onChange={(e) => set(vk, e.target.value === "" ? null : Number(e.target.value))} />
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button onClick={onSave} disabled={saving} className="btn-gold text-xs py-1.5 px-3 flex-1">
          {saving ? "Saving…" : "Save"}
        </button>
        {form.id && (
          <button onClick={onDelete} disabled={saving}
            className="flex items-center gap-1 text-xs py-1.5 px-2 border border-red-800 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main GearEditor ──────────────────────────────────────────────────────────

export function GearEditor({ artifacts, championImageUrl, championName, championFaction, onSave, onDelete }: Props) {
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [view, setView] = useState<"picker" | "stats">("picker");
  const [form, setForm] = useState<Artifact | null>(null);
  const [saving, setSaving] = useState(false);

  // One ref per slot button for portal positioning
  const btnRefs = useRef<Record<number, React.RefObject<HTMLButtonElement | null>>>({});
  ARTIFACT_SLOTS.forEach((s) => {
    if (!btnRefs.current[s.slot]) btnRefs.current[s.slot] = { current: null };
  });

  const bySlot = Object.fromEntries(artifacts.map((a) => [a.slot, a]));

  const openSlot = (slotNum: number) => {
    if (activeSlot === slotNum) { setActiveSlot(null); setForm(null); return; }
    setActiveSlot(slotNum);
    const existing = bySlot[slotNum];
    setForm(existing ? { ...existing } : { slot: slotNum });
    // Accessories skip the set picker — go straight to stats
    const isAcc = slotNum >= 7;
    setView(isAcc || existing?.setName ? "stats" : "picker");
  };

  const handleSetSelect = (setName: string) => {
    setForm((f) => ({ ...(f ?? { slot: activeSlot! }), setName }));
    setView("stats");
  };

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    await onSave({
      ...form,
      mainStatValue: form.mainStatValue ??
        (form.mainStat && form.artifactLevel != null
          ? scaleMainStat(MAIN_STAT_MAX[form.mainStat as keyof typeof MAIN_STAT_MAX] ?? 0, form.artifactLevel)
          : null),
    });
    setSaving(false);
    setActiveSlot(null);
    setForm(null);
  };

  const handleDelete = async () => {
    if (activeSlot == null) return;
    setSaving(true);
    await onDelete(activeSlot);
    setSaving(false);
    setActiveSlot(null);
    setForm(null);
  };

  const activeSlotDef = activeSlot != null ? ARTIFACT_SLOTS.find((s) => s.slot === activeSlot) : null;

  const renderSlot = (slotNum: number) => {
    const slotDef = ARTIFACT_SLOTS.find((s) => s.slot === slotNum)!;
    const isActive = activeSlot === slotNum;
    const isAcc = slotNum >= 7;

    // Determine popover direction based on slot position
    const preferLeft = [4, 5, 6, 9].includes(slotNum);
    const preferUp   = [3, 6, 7, 8, 9].includes(slotNum);

    return (
      <div key={slotNum}>
        <SlotButton
          slotDef={slotDef}
          artifact={bySlot[slotNum]}
          isActive={isActive}
          onClick={() => openSlot(slotNum)}
          btnRef={btnRefs.current[slotNum]}
          faction={championFaction}
        />
        {isActive && activeSlotDef && form && (
          <PortalPopover
            anchorRef={btnRefs.current[slotNum]}
            preferLeft={preferLeft}
            preferUp={preferUp}
            onClose={() => { setActiveSlot(null); setForm(null); }}
          >
            {view === "picker" && !isAcc ? (
              <SetPicker
                slotDef={activeSlotDef}
                current={bySlot[slotNum]}
                onSelect={handleSetSelect}
              />
            ) : (
              <StatEditor
                slotDef={activeSlotDef}
                form={form}
                onChange={setForm}
                onSave={handleSave}
                onDelete={handleDelete}
                onBack={() => setView("picker")}
                saving={saving}
                faction={championFaction}
                showBack={!isAcc && view === "stats" && !!form.setName}
              />
            )}
          </PortalPopover>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Fitting Room */}
      <div className="flex items-center gap-4 sm:gap-8">
        <div className="flex flex-col gap-2">{LEFT_SLOTS.map(renderSlot)}</div>

        {/* Champion portrait */}
        <div className="relative flex-shrink-0">
          <div className="w-28 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-gold/40 bg-surface-2 shadow-xl shadow-black/60">
            {championImageUrl ? (
              <Image src={championImageUrl} alt={championName ?? ""} fill
                className="object-cover object-top" unoptimized />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl font-display font-bold text-gold/20">
                {championName?.[0] ?? "?"}
              </div>
            )}
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-surface border border-gold/30 text-gold text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
            {artifacts.filter((a) => a.mainStat).length}/9
          </div>
        </div>

        <div className="flex flex-col gap-2">{RIGHT_SLOTS.map(renderSlot)}</div>
      </div>

      {/* Accessory row */}
      <div className="flex gap-2 mt-1">{ACC_SLOTS.map(renderSlot)}</div>
    </div>
  );
}
