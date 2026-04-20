"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChampionCard } from "@/components/champion-card";
import { ChampionFilters } from "@/components/champion-filters";
import { CopyLinkButton } from "@/components/copy-link-button";
import { ChampionModal, type UserChampionFull } from "@/components/champion-modal";
import { AiChat } from "@/components/ai-chat";
import { InventoryTab } from "@/components/inventory-tab";
import { ARENA_RANKS, DUNGEONS, type Artifact } from "@/lib/utils";
import { Plus, Save, ExternalLink } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Champion {
  id: number;
  name: string;
  faction?: string | null;
  rarity?: string | null;
  affinity?: string | null;
  role?: string | null;
  imageUrl?: string | null;
  baseHp: number; baseAtk: number; baseDef: number; baseSpd: number;
  baseCritRate: number; baseCritDmg: number; baseResistance: number; baseAccuracy: number;
  skills: Array<{ name: string; description: string }>;
}

type UserChampion = UserChampionFull & { champion: Champion };

const TABS = ["Roster", "Add Champion", "Account", "Dungeons", "Inventory"] as const;
type Tab = typeof TABS[number];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("Roster");
  const [userChampions, setUserChampions] = useState<UserChampion[]>([]);
  const [allChampions, setAllChampions] = useState<Champion[]>([]);
  const [filters, setFilters] = useState({ search: "", faction: "", rarity: "", affinity: "", role: "" });
  const [addFilters, setAddFilters] = useState({ search: "", faction: "", rarity: "", affinity: "", role: "" });
  const [profile, setProfile] = useState<any>(null);
  const [dungeonProgress, setDungeonProgress] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Modal state
  const [modalUc, setModalUc] = useState<UserChampion | null>(null);
  const [editState, setEditState] = useState<UserChampion | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/user/champions").then((r) => r.json()).then(setUserChampions);
    fetch("/api/user/profile").then((r) => r.json()).then((d) => {
      setProfile(d);
      setDungeonProgress(d.dungeonProgress || {});
    });
  }, [status]);

  useEffect(() => {
    if (tab !== "Add Champion") return;
    const params = new URLSearchParams();
    Object.entries(addFilters).forEach(([k, v]) => { if (v) params.set(k, v); });
    fetch(`/api/champions?${params}`).then((r) => r.json()).then(setAllChampions);
  }, [tab, addFilters]);

  const openModal = (uc: UserChampion) => {
    setModalUc(uc);
    setEditState({ ...uc });
  };

  const closeModal = () => {
    setModalUc(null);
    setEditState(null);
  };

  const addChampion = async (championId: number) => {
    const res = await fetch("/api/user/champions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ championId }),
    });
    if (res.ok) {
      const uc = await res.json();
      setUserChampions((prev) => [uc, ...prev]);
    }
  };

  const removeChampion = async () => {
    if (!editState) return;
    await fetch(`/api/user/champions/${editState.id}`, { method: "DELETE" });
    setUserChampions((prev) => prev.filter((uc) => uc.id !== editState.id));
    closeModal();
  };

  const saveChampion = async () => {
    if (!editState) return;
    setSaving(true);
    await fetch(`/api/user/champions/${editState.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        starRank: editState.starRank,
        ascensionLevel: editState.ascensionLevel,
        level: editState.level,
        blessingName: editState.blessingName,
        blessingLevel: editState.blessingLevel,
      }),
    });
    setUserChampions((prev) => prev.map((uc) => uc.id === editState.id ? editState : uc));
    setSaving(false);
  };

  const saveArtifact = async (artifact: Artifact) => {
    if (!editState) return;
    const res = await fetch(`/api/user/champions/${editState.id}/artifacts`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(artifact),
    });
    if (res.ok) {
      const saved = await res.json();
      const updatedArtifacts = [
        ...editState.artifacts.filter((a) => a.slot !== artifact.slot),
        saved,
      ].sort((a, b) => a.slot - b.slot);
      const updated = { ...editState, artifacts: updatedArtifacts };
      setEditState(updated);
      setUserChampions((prev) => prev.map((uc) => uc.id === editState.id ? updated : uc));
    }
  };

  const deleteArtifact = async (slot: number) => {
    if (!editState) return;
    const art = editState.artifacts.find((a) => a.slot === slot);
    if (!art?.id) return;
    await fetch(`/api/user/champions/${editState.id}/artifacts/${art.id}`, { method: "DELETE" });
    const updatedArtifacts = editState.artifacts.filter((a) => a.slot !== slot);
    const updated = { ...editState, artifacts: updatedArtifacts };
    setEditState(updated);
    setUserChampions((prev) => prev.map((uc) => uc.id === editState.id ? updated : uc));
  };

  const saveRelic = async (relic: any) => {
    if (!editState) return;
    const res = await fetch(`/api/user/champions/${editState.id}/relic`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(relic),
    });
    if (res.ok) {
      const saved = await res.json();
      const updated = { ...editState, relic: saved };
      setEditState(updated);
      setUserChampions((prev) => prev.map((uc) => uc.id === editState.id ? updated : uc));
    }
  };

  const deleteRelic = async () => {
    if (!editState) return;
    await fetch(`/api/user/champions/${editState.id}/relic`, { method: "DELETE" });
    const updated = { ...editState, relic: null };
    setEditState(updated);
    setUserChampions((prev) => prev.map((uc) => uc.id === editState.id ? updated : uc));
  };

  const saveProfile = async () => {
    setSaving(true);
    await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        arenaRank: profile.arenaRank,
        arenaTier: Number(profile.arenaTier),
        clanName: profile.clanName,
        serverRegion: profile.serverRegion,
        accountPower: Number(profile.accountPower),
      }),
    });
    setSaving(false);
  };

  const saveDungeons = async () => {
    setSaving(true);
    const payload: Record<string, number> = {};
    DUNGEONS.forEach(({ key }) => { payload[key] = Number(dungeonProgress[key] || 0); });
    await fetch("/api/user/dungeon-progress", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
  };

  const filtered = userChampions.filter((uc) => {
    const c = uc.champion;
    if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.faction && c.faction !== filters.faction) return false;
    if (filters.rarity && c.rarity !== filters.rarity) return false;
    if (filters.affinity && c.affinity !== filters.affinity) return false;
    if (filters.role && c.role !== filters.role) return false;
    return true;
  });

  const ownedIds = new Set(userChampions.map((uc) => uc.champion.id));

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-gold">My Dashboard</h1>
        {session && (
          <div className="flex items-center gap-2">
            <CopyLinkButton
              url={`${typeof window !== "undefined" ? window.location.origin : ""}/u/${session.user.username}`}
              label="Share Armory"
            />
            <a href={`/u/${session.user.username}`} target="_blank" rel="noopener noreferrer"
              className="btn-outline flex items-center gap-2 text-sm">
              <ExternalLink size={14} /> View Public Page
            </a>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border overflow-x-auto">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              tab === t ? "border-gold text-gold" : "border-transparent text-gray-400 hover:text-white"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* ── Roster ── */}
      {tab === "Roster" && (
        <div>
          <div className="mb-4">
            <ChampionFilters filters={filters} onChange={setFilters} />
          </div>
          <p className="text-gray-500 text-sm mb-4">{filtered.length} champions</p>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 mb-4">No champions yet.</p>
              <button onClick={() => setTab("Add Champion")} className="btn-gold flex items-center gap-2 mx-auto">
                <Plus size={16} /> Add Champions
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
              {filtered.map((uc) => (
                <ChampionCard
                  key={uc.id}
                  userChampion={uc}
                  selected={modalUc?.id === uc.id}
                  onClick={() => openModal(uc)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Add Champion ── */}
      {tab === "Add Champion" && (
        <div>
          <div className="mb-4">
            <ChampionFilters filters={addFilters} onChange={setAddFilters} />
          </div>
          <p className="text-gray-500 text-sm mb-4">{allChampions.length} champions</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
            {allChampions.map((c) => (
              <ChampionCard key={c.id} champion={c}
                showAdd={ownedIds.has(c.id) ? false : true}
                onAdd={() => addChampion(c.id)}
                onClick={() => {}} />
            ))}
          </div>
        </div>
      )}

      {/* ── Account ── */}
      {tab === "Account" && profile && (
        <div className="max-w-lg space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Arena Rank</label>
              <select className="select" value={profile.arenaRank}
                onChange={(e) => setProfile({ ...profile, arenaRank: e.target.value })}>
                {ARENA_RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Arena Tier</label>
              <input type="number" min={1} max={5} className="input"
                value={profile.arenaTier}
                onChange={(e) => setProfile({ ...profile, arenaTier: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Clan Name</label>
            <input type="text" className="input" value={profile.clanName || ""}
              onChange={(e) => setProfile({ ...profile, clanName: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Server Region</label>
            <select className="select" value={profile.serverRegion || ""}
              onChange={(e) => setProfile({ ...profile, serverRegion: e.target.value })}>
              <option value="">Select region</option>
              {["Global", "Europe", "Russia", "Asia"].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Account Power</label>
            <input type="number" className="input" value={profile.accountPower || 0}
              onChange={(e) => setProfile({ ...profile, accountPower: e.target.value })} />
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-gold flex items-center gap-2">
            <Save size={16} /> {saving ? "Saving…" : "Save Profile"}
          </button>
        </div>
      )}

      {/* ── Dungeons ── */}
      {tab === "Dungeons" && (
        <div className="max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {DUNGEONS.map(({ key, label, maxStage }) => (
              <div key={key} className="card">
                <label className="block text-sm text-gray-400 mb-2">{label}</label>
                <input type="number" min={0} max={maxStage} className="input"
                  value={dungeonProgress[key] || 0}
                  onChange={(e) => setDungeonProgress({ ...dungeonProgress, [key]: Number(e.target.value) })} />
                <p className="text-xs text-gray-600 mt-1">Max: {maxStage}</p>
              </div>
            ))}
          </div>
          <button onClick={saveDungeons} disabled={saving} className="btn-gold flex items-center gap-2">
            <Save size={16} /> {saving ? "Saving…" : "Save Progress"}
          </button>
        </div>
      )}

      {/* ── Inventory Tab ── */}
      {tab === "Inventory" && <InventoryTab />}

      {/* ── Champion Modal ── */}
      {editState && (
        <ChampionModal
          uc={editState}
          onClose={closeModal}
          onChange={(u) => setEditState(u as UserChampion)}
          onSave={saveChampion}
          onRemove={removeChampion}
          onArtifactSave={saveArtifact}
          onArtifactDelete={deleteArtifact}
          onRelicSave={saveRelic}
          onRelicDelete={deleteRelic}
          saving={saving}
        />
      )}

      {/* ── AI Chat ── */}
      <AiChat hasArmory={true} />
    </div>
  );
}
