"use client";
import { useState, useEffect } from "react";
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
} from "@/lib/utils";
import { Plus, Trash2, X, Filter } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface InventoryItem {
  id: number;
  slot: number;
  slotLabel: string;
  setName?: string | null;
  quality?: string | null;
  artifactLevel?: number | null;
  mainStat?: string | null;
  mainStatValue?: number | null;
  substat1Name?: string | null; substat1Value?: number | null;
  substat2Name?: string | null; substat2Value?: number | null;
  substat3Name?: string | null; substat3Value?: number | null;
  substat4Name?: string | null; substat4Value?: number | null;
}

const QUALITY_COLORS: Record<string, string> = {
  Normal: "#9e9e9e", Magic: "#4caf50", Rare: "#2196f3", Epic: "#9c27b0", Legendary: "#ff9800",
};

// ─── Item image ───────────────────────────────────────────────────────────────

function ItemImage({ item, size = 40 }: { item: Partial<InventoryItem>; size?: number }) {
  const [err, setErr] = useState(false);
  const slotDef = ARTIFACT_SLOTS.find((s) => s.slot === item.slot);
  const isAcc = (item.slot ?? 0) >= 7;
  const slotKey = slotDef ? (slotDef as any).slotKey ?? null : null;
  const url = err ? null
    : isAcc ? getAccessoryImageUrl(item.slot!, null)
    : item.setName ? getArtifactImageUrl(item.setName, slotKey)
    : null;

  if (!url) {
    return (
      <div className="flex items-center justify-center w-full h-full text-2xl opacity-30">
        {slotDef?.icon ?? "?"}
      </div>
    );
  }
  return (
    <Image src={url} alt={item.setName ?? "item"} width={size} height={size}
      className="object-contain drop-shadow-md" unoptimized onError={() => setErr(true)} />
  );
}

// ─── Add item form ────────────────────────────────────────────────────────────

function AddItemForm({ onAdd, onClose }: {
  onAdd: (item: Omit<InventoryItem, "id">) => Promise<void>;
  onClose: () => void;
}) {
  const [slot, setSlot] = useState(1);
  const [setName, setSetName] = useState("");
  const [quality, setQuality] = useState("");
  const [artifactLevel, setArtifactLevel] = useState(0);
  const [mainStat, setMainStat] = useState("");
  const [mainStatValue, setMainStatValue] = useState<number | "">("");
  const [substats, setSubstats] = useState([
    { name: "", value: "" }, { name: "", value: "" },
    { name: "", value: "" }, { name: "", value: "" },
  ]);
  const [saving, setSaving] = useState(false);

  const slotDef = ARTIFACT_SLOTS.find((s) => s.slot === slot)!;
  const isAcc = slot >= 7;
  const qColor = quality ? QUALITY_COLORS[quality] ?? "#555" : "#555";

  const autoMainVal = mainStat && artifactLevel != null
    ? scaleMainStat(MAIN_STAT_MAX[mainStat as keyof typeof MAIN_STAT_MAX] ?? 0, artifactLevel)
    : null;

  const handleAdd = async () => {
    setSaving(true);
    await onAdd({
      slot,
      slotLabel: slotDef.label,
      setName: isAcc ? null : (setName || null),
      quality: quality || null,
      artifactLevel,
      mainStat: mainStat || null,
      mainStatValue: mainStatValue !== "" ? Number(mainStatValue) : (autoMainVal ?? null),
      substat1Name: substats[0].name || null, substat1Value: substats[0].value ? Number(substats[0].value) : null,
      substat2Name: substats[1].name || null, substat2Value: substats[1].value ? Number(substats[1].value) : null,
      substat3Name: substats[2].name || null, substat3Value: substats[2].value ? Number(substats[2].value) : null,
      substat4Name: substats[3].name || null, substat4Value: substats[3].value ? Number(substats[3].value) : null,
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="card border-gold/30 space-y-4 mb-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-gold text-sm">Add Gear to Inventory</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={16} /></button>
      </div>

      {/* Preview */}
      <div className="flex items-center gap-4 p-3 rounded-xl border"
        style={{ borderColor: qColor, backgroundColor: `${qColor}11` }}>
        <div className="w-14 h-14 flex-shrink-0 flex items-center justify-center bg-surface-2 rounded-xl overflow-hidden">
          <ItemImage item={{ slot, setName: isAcc ? undefined : setName }} size={48} />
        </div>
        <div>
          <p className="font-semibold text-sm" style={{ color: qColor }}>
            {isAcc ? slotDef.label : (setName ? `${setName} ${slotDef.label}` : slotDef.label)}
          </p>
          <p className="text-xs text-gray-400">{quality || "—"} · +{artifactLevel}</p>
          {mainStat && (
            <p className="text-xs text-white mt-0.5">
              {mainStat}: <span className="text-gold font-bold">
                {mainStatValue !== "" ? mainStatValue : (autoMainVal ?? "—")}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Slot + Set + Quality + Level */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Slot</label>
          <select className="select text-sm" value={slot} onChange={(e) => { setSlot(Number(e.target.value)); setMainStat(""); }}>
            {ARTIFACT_SLOTS.map((s) => <option key={s.slot} value={s.slot}>{s.label}</option>)}
          </select>
        </div>
        {!isAcc && (
          <div>
            <label className="block text-xs text-gray-400 mb-1">Set</label>
            <select className="select text-sm" value={setName} onChange={(e) => setSetName(e.target.value)}>
              <option value="">— Set —</option>
              {ARTIFACT_SETS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Quality</label>
          <select className="select text-sm" value={quality} onChange={(e) => setQuality(e.target.value)}
            style={{ borderColor: qColor }}>
            <option value="">— Quality —</option>
            {ARTIFACT_QUALITIES.map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Level (0–16)</label>
          <input type="number" min={0} max={16} className="input text-sm"
            value={artifactLevel}
            onChange={(e) => setArtifactLevel(Math.min(16, Math.max(0, Number(e.target.value))))} />
        </div>
      </div>

      {/* Main stat */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Main Stat</label>
          <select className="select text-sm" value={mainStat} onChange={(e) => setMainStat(e.target.value)}>
            <option value="">— Stat —</option>
            {slotDef.mainOnly.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            Value {autoMainVal != null && <span className="text-gray-600 text-[10px] ml-1">(auto: {autoMainVal})</span>}
          </label>
          <input type="number" className="input text-sm"
            placeholder={autoMainVal != null ? String(autoMainVal) : ""}
            value={mainStatValue}
            onChange={(e) => setMainStatValue(e.target.value === "" ? "" : Number(e.target.value))} />
        </div>
      </div>

      {/* Substats */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Substats</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {substats.map((sub, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <select className="select text-xs py-1.5" value={sub.name}
                onChange={(e) => setSubstats((prev) => prev.map((s, j) => j === i ? { ...s, name: e.target.value } : s))}>
                <option value="">Sub {i + 1}</option>
                {STAT_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="number" className="input text-xs py-1.5" placeholder="Value"
                value={sub.value}
                onChange={(e) => setSubstats((prev) => prev.map((s, j) => j === i ? { ...s, value: e.target.value } : s))} />
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleAdd} disabled={saving} className="btn-gold w-full py-2.5 text-sm">
        {saving ? "Adding…" : "Add to Inventory"}
      </button>
    </div>
  );
}

// ─── Item card ────────────────────────────────────────────────────────────────

function ItemCard({ item, onDelete }: { item: InventoryItem; onDelete: () => void }) {
  const qColor = item.quality ? QUALITY_COLORS[item.quality] ?? "#555" : "#555";
  const substats = [
    [item.substat1Name, item.substat1Value],
    [item.substat2Name, item.substat2Value],
    [item.substat3Name, item.substat3Value],
    [item.substat4Name, item.substat4Value],
  ].filter(([n]) => n) as [string, number][];

  return (
    <div className="bg-surface-2 border border-border rounded-xl p-3 flex gap-3 hover:border-gold/20 transition-colors"
      style={{ borderTopColor: qColor, borderTopWidth: 2 }}>
      <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-surface rounded-xl overflow-hidden">
        <ItemImage item={item} size={44} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold truncate" style={{ color: qColor }}>
              {item.setName ? `${item.setName} ` : ""}{item.slotLabel}
            </p>
            <p className="text-[10px] text-gray-500">{item.quality ?? "—"} · +{item.artifactLevel ?? 0}</p>
          </div>
          <button onClick={onDelete} className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5">
            <Trash2 size={13} />
          </button>
        </div>
        {item.mainStat && (
          <div className="flex justify-between text-xs mt-1.5">
            <span className="text-gold font-semibold">{item.mainStat}</span>
            <span className="text-white font-bold">{item.mainStatValue ?? "—"}</span>
          </div>
        )}
        {substats.length > 0 && (
          <div className="mt-1 space-y-0.5 border-t border-border/50 pt-1">
            {substats.map(([name, val], i) => (
              <div key={i} className="flex justify-between text-[10px]">
                <span className="text-gray-500">{name}</span>
                <span className="text-gray-300">{val}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main InventoryTab ────────────────────────────────────────────────────────

export function InventoryTab() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filterSlot, setFilterSlot] = useState<number | "">("");
  const [filterSet, setFilterSet] = useState("");

  useEffect(() => {
    fetch("/api/user/inventory").then((r) => r.json()).then(setItems);
  }, []);

  const addItem = async (item: Omit<InventoryItem, "id">) => {
    const res = await fetch("/api/user/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      const saved = await res.json();
      setItems((prev) => [saved, ...prev]);
    }
  };

  const deleteItem = async (id: number) => {
    await fetch(`/api/user/inventory/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const filtered = items.filter((i) => {
    if (filterSlot !== "" && i.slot !== filterSlot) return false;
    if (filterSet && i.setName !== filterSet) return false;
    return true;
  });

  // Unique sets in inventory for filter
  const ownedSets = [...new Set(items.map((i) => i.setName).filter(Boolean))] as string[];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-semibold text-gold">Gear Inventory</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {items.length} item{items.length !== 1 ? "s" : ""} — used by the AI advisor and combat simulator
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-gold flex items-center gap-1.5 text-sm py-2 px-4">
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Add form */}
      {showForm && <AddItemForm onAdd={addItem} onClose={() => setShowForm(false)} />}

      {/* Filters */}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Filter size={12} />
          </div>
          <select className="select text-xs py-1.5 w-auto" value={filterSlot}
            onChange={(e) => setFilterSlot(e.target.value === "" ? "" : Number(e.target.value))}>
            <option value="">All Slots</option>
            {ARTIFACT_SLOTS.map((s) => <option key={s.slot} value={s.slot}>{s.label}</option>)}
          </select>
          {ownedSets.length > 0 && (
            <select className="select text-xs py-1.5 w-auto" value={filterSet}
              onChange={(e) => setFilterSet(e.target.value)}>
              <option value="">All Sets</option>
              {ownedSets.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          {(filterSlot !== "" || filterSet) && (
            <button onClick={() => { setFilterSlot(""); setFilterSet(""); }}
              className="text-xs text-gray-500 hover:text-gold transition-colors">
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Item list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-surface-2 rounded-2xl border border-dashed border-border">
          <p className="text-gray-500 text-sm mb-1">
            {items.length === 0 ? "No gear in inventory yet." : "No items match your filters."}
          </p>
          {items.length === 0 && (
            <p className="text-xs text-gray-600">
              Add your unequipped gear so the AI advisor and simulator can factor it in.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} onDelete={() => deleteItem(item.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
