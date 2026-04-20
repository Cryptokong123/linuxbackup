"use client";
import { useState } from "react";
import { Trash2, Save } from "lucide-react";
import { STAT_NAMES } from "@/lib/utils";

// Relic types in RAID
export const RELIC_TYPES = [
  "Sword", "Shield", "Helmet", "Armor", "Boots", "Gloves",
  "Ring", "Amulet", "Banner",
] as const;

export const RELIC_RARITIES = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"] as const;

const RARITY_COLORS: Record<string, string> = {
  Common: "#9e9e9e", Uncommon: "#4caf50", Rare: "#2196f3",
  Epic: "#9c27b0", Legendary: "#ff9800", Mythical: "#e91e63",
};

// Relic primary stat max values at level 25 (community-approximate)
const RELIC_PRIMARY_MAX: Record<string, number> = {
  "HP": 12_000, "HP%": 80, "ATK": 800, "ATK%": 80,
  "DEF": 800, "DEF%": 80, "SPD": 60, "C.RATE": 50,
  "C.DMG": 100, "RES": 120, "ACC": 120,
};

export interface RelicData {
  id?: number;
  relicType?: string | null;
  rarity?: string | null;
  relicLevel?: number | null;
  primaryStat?: string | null;
  primaryValue?: number | null;
  substat1Name?: string | null; substat1Value?: number | null;
  substat2Name?: string | null; substat2Value?: number | null;
  substat3Name?: string | null; substat3Value?: number | null;
}

interface Props {
  relic?: RelicData | null;
  userChampionId: number;
  onSave: (relic: RelicData) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function RelicEditor({ relic, userChampionId, onSave, onDelete }: Props) {
  const [form, setForm] = useState<RelicData>(relic ?? {});
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(!!relic?.relicType);

  const set = (k: keyof RelicData, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const qColor = form.rarity ? RARITY_COLORS[form.rarity] ?? "#555" : "#555";

  // Auto-calculate primary value from level
  const autoVal = form.primaryStat && form.relicLevel
    ? Math.round((RELIC_PRIMARY_MAX[form.primaryStat] ?? 0) * (form.relicLevel / 25))
    : null;

  const handleSave = async () => {
    setSaving(true);
    await onSave({ ...form, primaryValue: form.primaryValue ?? autoVal ?? null });
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true);
    await onDelete();
    setForm({});
    setSaving(false);
  };

  const substats: Array<[keyof RelicData, keyof RelicData]> = [
    ["substat1Name", "substat1Value"],
    ["substat2Name", "substat2Value"],
    ["substat3Name", "substat3Value"],
  ];

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-surface-2 hover:bg-surface transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="text-lg">🔮</div>
          <div className="text-left">
            <p className="text-sm font-semibold text-white">
              {form.relicType ? `${form.relicType} Relic` : "Relic Slot"}
            </p>
            {form.rarity && (
              <p className="text-[10px]" style={{ color: qColor }}>
                {form.rarity} · Lv.{form.relicLevel ?? 1}
                {form.primaryStat && ` · ${form.primaryStat}: ${form.primaryValue ?? autoVal ?? "—"}`}
              </p>
            )}
            {!form.relicType && <p className="text-[10px] text-gray-600">Click to add relic</p>}
          </div>
        </div>
        <span className="text-gray-500 text-xs">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div className="p-4 space-y-3 bg-surface">
          {/* Type + Rarity + Level */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Type</label>
              <select className="select text-xs py-1.5" value={form.relicType ?? ""}
                onChange={(e) => set("relicType", e.target.value || null)}>
                <option value="">— Type —</option>
                {RELIC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Rarity</label>
              <select className="select text-xs py-1.5" value={form.rarity ?? ""}
                onChange={(e) => set("rarity", e.target.value || null)}
                style={{ borderColor: qColor }}>
                <option value="">— Rarity —</option>
                {RELIC_RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Level (1–25)</label>
              <input type="number" min={1} max={25} className="input text-xs py-1.5"
                value={form.relicLevel ?? 1}
                onChange={(e) => set("relicLevel", Math.min(25, Math.max(1, Number(e.target.value))))} />
            </div>
          </div>

          {/* Primary stat */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Primary Stat</label>
              <select className="select text-xs py-1.5" value={form.primaryStat ?? ""}
                onChange={(e) => set("primaryStat", e.target.value || null)}>
                <option value="">— Stat —</option>
                {STAT_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Value {autoVal != null && <span className="text-gray-600 text-[10px]">(auto: {autoVal})</span>}
              </label>
              <input type="number" className="input text-xs py-1.5"
                placeholder={autoVal != null ? String(autoVal) : ""}
                value={form.primaryValue ?? ""}
                onChange={(e) => set("primaryValue", e.target.value === "" ? null : Number(e.target.value))} />
            </div>
          </div>

          {/* Substats */}
          <div>
            <label className="block text-xs text-gray-400 mb-2">Substats (up to 3)</label>
            <div className="space-y-2">
              {substats.map(([nk, vk], i) => (
                <div key={i} className="grid grid-cols-2 gap-2">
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
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={handleSave} disabled={saving} className="btn-gold text-xs py-1.5 px-4 flex-1 flex items-center justify-center gap-1.5">
              <Save size={12} /> {saving ? "Saving…" : "Save Relic"}
            </button>
            {form.id && (
              <button onClick={handleDelete} disabled={saving}
                className="flex items-center gap-1 text-xs py-1.5 px-3 border border-red-800 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
