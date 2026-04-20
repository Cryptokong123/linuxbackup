"use client";
import { FACTIONS, RARITIES, AFFINITIES, ROLES } from "@/lib/utils";

interface Filters {
  search: string;
  faction: string;
  rarity: string;
  affinity: string;
  role: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function ChampionFilters({ filters, onChange }: Props) {
  const update = (key: keyof Filters, value: string) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="flex flex-wrap gap-3">
      <input
        type="text"
        placeholder="Search champions..."
        value={filters.search}
        onChange={(e) => update("search", e.target.value)}
        className="input max-w-xs"
      />
      <select className="select w-auto" value={filters.faction} onChange={(e) => update("faction", e.target.value)}>
        <option value="">All Factions</option>
        {FACTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
      </select>
      <select className="select w-auto" value={filters.rarity} onChange={(e) => update("rarity", e.target.value)}>
        <option value="">All Rarities</option>
        {RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <select className="select w-auto" value={filters.affinity} onChange={(e) => update("affinity", e.target.value)}>
        <option value="">All Affinities</option>
        {AFFINITIES.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>
      <select className="select w-auto" value={filters.role} onChange={(e) => update("role", e.target.value)}>
        <option value="">All Roles</option>
        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
    </div>
  );
}
