import { useEffect, useState } from 'react';
import { MapPin, Plus, Archive, Trash2, Edit3, Droplets, Layers } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal, EmptyState, LoadingCards, PageHeader } from '../components/ui/UiKit';

const INITIAL_FORM = {
  name: '',
  area: 2.5,
  unit: 'acres',
  region: 'Punjab',
  soilType: 'alluvial',
  pH: '7.1',
  N: '220',
  P: '16',
  K: '185',
  water: 'canal',
  season: 'Rabi',
  notes: '',
};

export default function PlotsPage() {
  const { addToast } = useToast();
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPlots = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/plots?archived=${showArchived}`);
      setPlots(data.plots);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlots();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      area: Number(form.area),
      pH: form.pH === '' ? null : Number(form.pH),
      N: form.N === '' ? null : Number(form.N),
      P: form.P === '' ? null : Number(form.P),
      K: form.K === '' ? null : Number(form.K),
    };

    try {
      if (editingId) {
        await apiRequest(`/plots/${editingId}`, { method: 'PUT', body: payload });
        addToast('Plot updated successfully.');
      } else {
        await apiRequest('/plots', { method: 'POST', body: payload });
        addToast('New farm plot added.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(INITIAL_FORM);
      loadPlots();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const startEdit = (plot) => {
    setEditingId(plot._id);
    setForm({
      name: plot.name,
      area: plot.area,
      unit: plot.unit,
      region: plot.region,
      soilType: plot.soilType,
      pH: plot.pH ?? '',
      N: plot.N ?? '',
      P: plot.P ?? '',
      K: plot.K ?? '',
      water: plot.water,
      season: plot.season,
      notes: plot.notes || '',
    });
    setShowForm(true);
  };

  const toggleArchive = async (plot) => {
    try {
      await apiRequest(`/plots/${plot._id}`, {
        method: 'PUT',
        body: { archived: !plot.archived },
      });
      addToast(plot.archived ? 'Plot restored to active.' : 'Plot archived.');
      loadPlots();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/plots/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Plot deleted permanently.');
      setDeleteTarget(null);
      loadPlots();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module A • Farm Records"
        title="Farms & Plot Management"
        subtitle="Maintain land parcels, soil types, pH & N/P/K readings, and irrigation capacity for accurate crop and fertilizer guidance."
        actions={
          <>
            <button
              onClick={() => setShowArchived((v) => !v)}
              className="px-4 py-2.5 rounded-xl border border-[#cfc6ad] bg-white text-sm font-semibold text-[#17281e] hover:bg-[#f1ece0]"
            >
              {showArchived ? 'Hide Archived' : 'Show Archived'}
            </button>
            <button
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setShowForm((s) => !s);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#14452f] hover:bg-[#0f3322] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Plot</span>
            </button>
          </>
        }
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="agri-card p-6 space-y-5 border-2 border-[#1b5e3f]/25">
          <h2 className="font-display text-xl font-bold text-[#143322]">
            {editingId ? 'Edit Plot Details' : 'Register New Farm Plot'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Plot Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., East Tubewell Block"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Area *</label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="acres">Acres</option>
                <option value="hectares">Hectares</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">State / Region *</label>
              <input
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Soil Type</label>
              <select
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="alluvial">Alluvial</option>
                <option value="loamy">Loamy</option>
                <option value="clay">Clay</option>
                <option value="sandy">Sandy</option>
                <option value="black">Black Cotton</option>
                <option value="red">Red Soil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Water Source</label>
              <select
                value={form.water}
                onChange={(e) => setForm({ ...form, water: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="rainfed">Rainfed</option>
                <option value="limited_irrigation">Limited Irrigation</option>
                <option value="canal">Canal</option>
                <option value="tubewell">Tubewell</option>
                <option value="drip">Drip Irrigation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Target Season</label>
              <select
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Soil pH (optional)</label>
              <input
                type="number"
                step="0.1"
                min="3.5"
                max="9.5"
                value={form.pH}
                onChange={(e) => setForm({ ...form, pH: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Nitrogen N (kg/ha)</label>
              <input
                type="number"
                min="0"
                value={form.N}
                onChange={(e) => setForm({ ...form, N: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Phosphorus P (kg/ha)</label>
              <input
                type="number"
                min="0"
                value={form.P}
                onChange={(e) => setForm({ ...form, P: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Potassium K (kg/ha)</label>
              <input
                type="number"
                min="0"
                value={form.K}
                onChange={(e) => setForm({ ...form, K: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Notes</label>
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Drainage, previous crop residue, etc."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-xl border border-[#cfc6ad] text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#14452f] text-white text-sm font-semibold hover:bg-[#0f3322]"
            >
              {editingId ? 'Save Changes' : 'Create Plot'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingCards count={3} />
      ) : plots.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No plots added yet"
          description="Add your first farm plot with area, soil type, and irrigation details to unlock tailored crop planning."
          action={
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2.5 rounded-xl bg-[#14452f] text-white text-sm font-semibold"
            >
              Add First Plot
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {plots.map((plot) => (
            <div key={plot._id} className={`agri-card agri-card-hover p-5 flex flex-col justify-between gap-4 ${plot.archived ? 'opacity-70' : ''}`}>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#e8f2eb] text-[#14452f]">
                      {plot.season} • {plot.region}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#143322] mt-2">{plot.name}</h3>
                  </div>
                  <span className="font-display text-lg font-bold tabular-nums text-[#14452f] bg-[#f4efe1] px-3 py-1 rounded-xl">
                    {plot.area} {plot.unit}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-[#4a6152]">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f6f3ea] capitalize">
                    <Layers className="h-3.5 w-3.5" /> {plot.soilType} soil
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f6f3ea] capitalize">
                    <Droplets className="h-3.5 w-3.5" /> {plot.water.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center bg-[#faf7ee] p-2.5 rounded-xl border border-[#ebe4d0]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-[#667b6d]">pH</p>
                    <p className="font-bold text-sm tabular-nums">{plot.pH ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-[#667b6d]">N</p>
                    <p className="font-bold text-sm tabular-nums">{plot.N ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-[#667b6d]">P</p>
                    <p className="font-bold text-sm tabular-nums">{plot.P ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-[#667b6d]">K</p>
                    <p className="font-bold text-sm tabular-nums">{plot.K ?? '—'}</p>
                  </div>
                </div>

                {plot.notes && <p className="text-xs text-[#5b7163] italic">{plot.notes}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#ece6d5]">
                <button
                  onClick={() => startEdit(plot)}
                  className="px-3 py-1.5 rounded-lg border border-[#d6ceb8] text-xs font-semibold hover:bg-[#f2ede0] inline-flex items-center gap-1"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => toggleArchive(plot)}
                  className="px-3 py-1.5 rounded-lg border border-[#d6ceb8] text-xs font-semibold hover:bg-[#f2ede0] inline-flex items-center gap-1"
                >
                  <Archive className="h-3.5 w-3.5" /> {plot.archived ? 'Restore' : 'Archive'}
                </button>
                <button
                  onClick={() => setDeleteTarget(plot)}
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Plot Permanently?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? You can also archive it instead to preserve historical context.`}
        confirmLabel="Delete Plot"
        danger
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
