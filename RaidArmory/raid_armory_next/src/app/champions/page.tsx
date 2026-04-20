"use client";
import { useState, useEffect } from "react";
import { ChampionCard } from "@/components/champion-card";
import { ChampionFilters } from "@/components/champion-filters";
import { ChampionViewModal, type ViewUserChampion } from "@/components/champion-view-modal";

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
  skills: Array<{ name: string; description: string }>;
}

// Wrap a bare champion into a ViewUserChampion for the modal (max stats, no gear)
function toViewUc(c: Champion): ViewUserChampion {
  return {
    id: 0,
    starRank: 6,
    ascensionLevel: 0,
    level: 60,
    blessingLevel: 1,
    champion: c,
    artifacts: [],
  };
}

export default function ChampionsPage() {
  const [champions, setChampions] = useState<Champion[]>([]);
  const [filters, setFilters] = useState({ search: "", faction: "", rarity: "", affinity: "", role: "" });
  const [selected, setSelected] = useState<Champion | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setLoading(true);
    fetch(`/api/champions?${params}`)
      .then((r) => r.json())
      .then((data) => { setChampions(data); setLoading(false); });
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-gold mb-6">Champion Database</h1>
      <div className="mb-6">
        <ChampionFilters filters={filters} onChange={setFilters} />
      </div>
      {loading ? (
        <div className="text-center text-gray-500 py-20">Loading champions...</div>
      ) : (
        <>
          <p className="text-gray-500 text-sm mb-4">{champions.length} champions</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
            {champions.map((c) => (
              <ChampionCard key={c.id} champion={c} onClick={() => setSelected(c)} />
            ))}
          </div>
        </>
      )}
      {selected && (
        <ChampionViewModal uc={toViewUc(selected)} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
