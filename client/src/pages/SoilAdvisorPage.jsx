import { useEffect, useState } from 'react';
import { FlaskConical, ShieldAlert, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner, PageHeader } from '../components/ui/UiKit';

export default function SoilAdvisorPage() {
  const { addToast } = useToast();
  const [plots, setPlots] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    plotId: '',
    crop: 'Wheat',
    soilType: 'alluvial',
    pH: 7.0,
    N: 210,
    P: 11,
    K: 170,
    units: 'kg/ha',
    saveRecord: true,
  });
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadInitial = () => {
    apiRequest('/plots').then((d) => setPlots(d.plots || [])).catch(() => {});
    apiRequest('/soil/records').then((d) => setRecords(d.records || [])).catch(() => {});
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handlePlotPick = (plotId) => {
    const p = plots.find((x) => x._id === plotId);
    if (!p) {
      setForm((f) => ({ ...f, plotId: '' }));
      return;
    }
    setForm((f) => ({
      ...f,
      plotId,
      soilType: p.soilType,
      pH: p.pH ?? f.pH,
      N: p.N ?? f.N,
      P: p.P ?? f.P,
      K: p.K ?? f.K,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/soil/advice', {
        method: 'POST',
        body: {
          ...form,
          plotId: form.plotId || null,
          pH: Number(form.pH),
          N: Number(form.N),
          P: Number(form.P),
          K: Number(form.K),
        },
      });
      setAdvice(res.advisorOutput);
      if (res.record) {
        addToast('Soil test record saved and guidance generated.');
        loadInitial();
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    try {
      await apiRequest(`/soil/records/${id}`, { method: 'DELETE' });
      addToast('Soil record deleted.');
      loadInitial();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module D • ICAR-Referenced Guidance"
        title="Soil & Fertilizer Advisor"
        subtitle="Identify nutrient gaps from soil pH and N/P/K readings using ICAR standard soil fertility limits and track history per plot."
      />

      <DisclaimerBanner
        variant="warning"
        text="Safety Notice: Fertilizer recommendations depend on crop variety, certified soil testing, soil moisture, local practice, and product concentration. This tool does not replace a certified soil lab or agricultural extension officer."
      />

      <form onSubmit={handleSubmit} className="agri-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Link Plot (Optional)</label>
            <select
              value={form.plotId}
              onChange={(e) => handlePlotPick(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            >
              <option value="">Standalone Reading</option>
              {plots.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Target Crop *</label>
            <input
              required
              value={form.crop}
              onChange={(e) => setForm({ ...form, crop: e.target.value })}
              placeholder="Wheat, Paddy, Maize, Mustard..."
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
              <option value="black">Black</option>
              <option value="red">Red</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Nutrient Units</label>
            <select
              value={form.units}
              onChange={(e) => setForm({ ...form, units: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            >
              <option value="kg/ha">kg/ha (Standard Indian Lab)</option>
              <option value="ppm">ppm (mg/kg)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Soil pH *</label>
            <input
              type="number"
              step="0.1"
              min="3.5"
              max="9.5"
              required
              value={form.pH}
              onChange={(e) => setForm({ ...form, pH: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Nitrogen (N) *</label>
            <input
              type="number"
              required
              min="0"
              value={form.N}
              onChange={(e) => setForm({ ...form, N: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Phosphorus (P) *</label>
            <input
              type="number"
              required
              min="0"
              value={form.P}
              onChange={(e) => setForm({ ...form, P: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Potassium (K) *</label>
            <input
              type="number"
              required
              min="0"
              value={form.K}
              onChange={(e) => setForm({ ...form, K: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-[#465e50]">
            <input
              type="checkbox"
              checked={form.saveRecord}
              onChange={(e) => setForm({ ...form, saveRecord: e.target.checked })}
            />
            <span>Save reading to plot soil history</span>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#14452f] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0f3322]"
          >
            <FlaskConical className="h-4 w-4" />
            <span>{loading ? 'Analyzing...' : 'Evaluate Soil & Generate Advice'}</span>
          </button>
        </div>
      </form>

      {advice && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 agri-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#143322]">Nutrient Gap & pH Report</h2>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#e9f2eb] text-[#14452f]">
                {advice.overallStatus}
              </span>
            </div>

            <div className="rounded-xl bg-[#faf7ee] p-4 border border-[#e6dec9]">
              <p className="text-xs font-bold uppercase text-[#5b7163]">pH Assessment ({advice.pHAssessment.pH})</p>
              <p className="font-semibold text-[#143322] mt-0.5">{advice.pHAssessment.status}</p>
              <p className="text-xs text-[#4a6152] mt-1">{advice.pHAssessment.advice}</p>
            </div>

            <div className="space-y-3">
              {advice.nutrientGaps.map((g) => (
                <div key={g.nutrient} className="rounded-xl border border-[#e6dec9] p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#143322]">
                      {g.nutrient}: {g.normalizedKgHa} kg/ha
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        g.rating === 'Low'
                          ? 'bg-rose-100 text-rose-800'
                          : g.rating === 'Medium'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {g.rating}
                    </span>
                  </div>
                  <p className="text-xs text-[#4a6152]">{g.statusMessage}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 agri-card p-6 space-y-4 bg-[#fbf9f2]">
            <h2 className="font-display text-xl font-bold text-[#143322]">Fertilizer Guidance</h2>
            <div className="space-y-3">
              {advice.fertilizerGuidance.map((fg, i) => (
                <div key={i} className="rounded-xl bg-white border border-[#e2dac5] p-4 space-y-1">
                  <p className="font-bold text-sm text-[#143322]">{fg.product}</p>
                  {fg.approxKgPerAcre !== null && (
                    <p className="text-xs font-semibold text-emerald-800 tabular-nums">
                      Approx: {fg.approxKgPerAcre} kg/acre ({fg.approxKgPerHectare} kg/ha)
                    </p>
                  )}
                  <p className="text-xs text-[#5b7163]">{fg.timing}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-600" /> Uncertainty & Reference Basis
              </p>
              <ul className="list-disc pl-4 space-y-1">
                {advice.uncertaintyNotes.map((u, idx) => (
                  <li key={idx}>{u}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Historical Soil Records */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#143322]">Saved Soil Test History</h2>
        {records.length === 0 ? (
          <p className="text-sm text-[#5b7163]">No saved soil records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#e2dac5] text-xs uppercase text-[#5b7163]">
                  <th className="py-2">Date</th>
                  <th className="py-2">Plot</th>
                  <th className="py-2">Crop</th>
                  <th className="py-2">pH</th>
                  <th className="py-2">N / P / K</th>
                  <th className="py-2">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece6d5] tabular-nums">
                {records.map((rec) => (
                  <tr key={rec._id}>
                    <td className="py-2.5">{new Date(rec.testDate).toLocaleDateString('en-IN')}</td>
                    <td className="py-2.5">{rec.plotId?.name || 'Standalone'}</td>
                    <td className="py-2.5 font-semibold">{rec.crop}</td>
                    <td className="py-2.5">{rec.readings?.pH}</td>
                    <td className="py-2.5">
                      {rec.readings?.N} / {rec.readings?.P} / {rec.readings?.K} {rec.units}
                    </td>
                    <td className="py-2.5 text-xs">{rec.advisorOutput?.overallStatus}</td>
                    <td className="py-2.5 text-right">
                      <button onClick={() => deleteRecord(rec._id)} className="text-rose-600 hover:text-rose-800">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
