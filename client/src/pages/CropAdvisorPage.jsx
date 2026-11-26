import { useEffect, useState } from 'react';
import { Sprout, CheckCircle2, AlertTriangle, Scale, Download, BookmarkCheck } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner, PageHeader } from '../components/ui/UiKit';

export default function CropAdvisorPage() {
  const { addToast } = useToast();
  const [plots, setPlots] = useState([]);
  const [form, setForm] = useState({
    plotId: '',
    region: 'Punjab',
    season: 'Rabi',
    plotSizeAcres: 3,
    soilType: 'alluvial',
    pH: '7.1',
    water: 'canal',
    budget: 75000,
    riskTolerance: 'medium',
  });
  const [result, setResult] = useState(null);
  const [compareSlugs, setCompareSlugs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest('/plots')
      .then((d) => setPlots(d.plots || []))
      .catch(() => {});
  }, []);

  const handlePlotSelect = (plotId) => {
    const found = plots.find((p) => p._id === plotId);
    if (!found) {
      setForm((f) => ({ ...f, plotId: '' }));
      return;
    }
    const acres = found.unit === 'hectares' ? +(found.area * 2.471).toFixed(2) : found.area;
    setForm((f) => ({
      ...f,
      plotId,
      region: found.region,
      season: found.season,
      plotSizeAcres: acres,
      soilType: found.soilType,
      pH: found.pH ?? '',
      water: found.water,
    }));
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest('/crops/recommend', {
        method: 'POST',
        body: {
          ...form,
          plotId: form.plotId || null,
          plotSizeAcres: Number(form.plotSizeAcres),
          pH: form.pH === '' ? null : Number(form.pH),
          budget: form.budget ? Number(form.budget) : null,
        },
      });
      setResult(data);
      setCompareSlugs(data.recommendations.slice(0, 2).map((r) => r.slug));
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleCompare = (slug) => {
    setCompareSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 3 ? [...prev, slug] : prev
    );
  };

  const saveSelectedAsPlan = async (crop) => {
    try {
      await apiRequest('/plans', {
        method: 'POST',
        body: {
          plotId: form.plotId || null,
          title: `${crop.name.split('(')[0].trim()} — ${result.season} Plan`,
          season: result.season,
          inputs: {
            budget: Number(form.budget || 0),
            landAcres: Number(form.plotSizeAcres),
            constraintType: 'land',
          },
          algorithm: 'recommendation',
          selectedCrops: [
            {
              cropId: crop.cropId,
              cropName: crop.name,
              allocatedAcres: Number(form.plotSizeAcres),
              estimatedCost: crop.estimatesForPlot.totalEstimatedCost,
              estimatedRevenue: crop.estimatesForPlot.expectedRevenue,
              estimatedProfit: crop.estimatesForPlot.expectedNetProfit,
              waterMm: crop.waterMm * Number(form.plotSizeAcres),
            },
          ],
          estimates: {
            totalCost: crop.estimatesForPlot.totalEstimatedCost,
            totalRevenue: crop.estimatesForPlot.expectedRevenue,
            totalProfit: crop.estimatesForPlot.expectedNetProfit,
            usedAcres: Number(form.plotSizeAcres),
            usedWaterMm: crop.waterMm * Number(form.plotSizeAcres),
          },
          assumptions: [result.transparencyNote, `Source: ${crop.dataSource} (${crop.sourceDate})`],
        },
      });
      addToast(`Saved "${crop.name}" plan to your dashboard!`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const exportSummary = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agrisaathi-crop-advice-${result.season}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const comparedItems = result?.recommendations.filter((r) => compareSlugs.includes(r.slug)) || [];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module B • Explainable Agronomy"
        title="Crop Recommendation & Planning"
        subtitle="Filter curated crops by season, soil, pH, water availability, and budget—with transparent suitability explanations."
        actions={
          result && (
            <button
              onClick={exportSummary}
              className="px-4 py-2.5 rounded-xl border border-[#cfc6ad] bg-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#f2ede0]"
            >
              <Download className="h-4 w-4" /> Export Summary
            </button>
          )
        }
      />

      <DisclaimerBanner />

      <form onSubmit={handleAnalyze} className="agri-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Pre-fill from Plot</label>
            <select
              value={form.plotId}
              onChange={(e) => handlePlotSelect(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            >
              <option value="">Manual Inputs</option>
              {plots.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.area} {p.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Season</label>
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
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Plot Size (Acres)</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              value={form.plotSizeAcres}
              onChange={(e) => setForm({ ...form, plotSizeAcres: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Region / State</label>
            <input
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
              <option value="black">Black</option>
              <option value="red">Red</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Water Availability</label>
            <select
              value={form.water}
              onChange={(e) => setForm({ ...form, water: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            >
              <option value="rainfed">Rainfed</option>
              <option value="limited_irrigation">Limited Irrigation</option>
              <option value="canal">Canal</option>
              <option value="tubewell">Tubewell</option>
              <option value="drip">Drip</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Budget (₹)</label>
            <input
              type="number"
              min="1000"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Soil pH (Optional)</label>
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-[#465e50]">Risk Tolerance:</span>
            {['low', 'medium', 'high'].map((rk) => (
              <button
                key={rk}
                type="button"
                onClick={() => setForm({ ...form, riskTolerance: rk })}
                className={`px-3 py-1 rounded-full text-xs font-bold capitalize border ${
                  form.riskTolerance === rk
                    ? 'bg-[#14452f] text-white border-[#14452f]'
                    : 'bg-white text-[#465e50] border-[#d6ceb8]'
                }`}
              >
                {rk}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#14452f] hover:bg-[#0f3322] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Sprout className="h-4 w-4" />
            <span>{loading ? 'Evaluating...' : 'Generate Crop Recommendations'}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          {result.missingInputs?.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Missing optional inputs flagged:</span> {result.missingInputs.join(', ')}. Recommendations would be sharper with complete soil test values.
              </div>
            </div>
          )}

          {/* Side-by-side comparison */}
          {comparedItems.length >= 2 && (
            <div className="agri-card p-5 space-y-3 bg-[#fbf9f2]">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#14452f]" />
                <h2 className="font-display text-lg font-bold text-[#143322]">Side-by-Side Plan Comparison</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#e2dac5] text-xs uppercase text-[#5b7163]">
                      <th className="py-2 pr-4">Metric</th>
                      {comparedItems.map((c) => (
                        <th key={c.slug} className="py-2 px-3 font-bold text-[#143322]">
                          {c.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece6d5] tabular-nums">
                    <tr>
                      <td className="py-2 pr-4 font-medium">Suitability Score</td>
                      {comparedItems.map((c) => (
                        <td key={c.slug} className="py-2 px-3 font-bold text-emerald-800">{c.suitabilityScore}/100 ({c.suitabilityBand})</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-medium">Duration / Water</td>
                      {comparedItems.map((c) => (
                        <td key={c.slug} className="py-2 px-3">{c.durationDays} days • {c.waterMm} mm</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-medium">Est. Input Cost</td>
                      {comparedItems.map((c) => (
                        <td key={c.slug} className="py-2 px-3">₹{c.estimatesForPlot.totalEstimatedCost.toLocaleString('en-IN')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-medium">Expected Yield Range</td>
                      {comparedItems.map((c) => (
                        <td key={c.slug} className="py-2 px-3">{c.estimatesForPlot.yieldRangeQuintals.min}–{c.estimatesForPlot.yieldRangeQuintals.max} qtl</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-medium">Expected Net Profit</td>
                      {comparedItems.map((c) => (
                        <td key={c.slug} className="py-2 px-3 font-bold text-[#14452f]">₹{c.estimatesForPlot.expectedNetProfit.toLocaleString('en-IN')}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recommendation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.recommendations.map((crop) => {
              const isSelectedCompare = compareSlugs.includes(crop.slug);
              return (
                <div key={crop.slug} className="agri-card agri-card-hover p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#143322]">{crop.name}</h3>
                        <p className="text-xs text-[#5b7163]">
                          {crop.localNames?.hi} • {crop.localNames?.pa} • {crop.durationDays} days
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-3 py-1 rounded-xl bg-[#14452f] text-white font-bold text-sm tabular-nums">
                          {crop.suitabilityScore}%
                        </span>
                        <p className="text-[11px] font-semibold text-[#5b7163] mt-0.5">{crop.suitabilityBand} Fit</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#faf7ee] p-3 rounded-xl text-center tabular-nums">
                      <div>
                        <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Est. Cost</p>
                        <p className="font-bold text-sm">₹{crop.estimatesForPlot.totalEstimatedCost.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Yield Range</p>
                        <p className="font-bold text-sm">{crop.estimatesForPlot.yieldRangeQuintals.min}–{crop.estimatesForPlot.yieldRangeQuintals.max} qtl</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Est. Profit</p>
                        <p className="font-bold text-sm text-emerald-800">₹{crop.estimatesForPlot.expectedNetProfit.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {crop.reasons.map((r, i) => (
                        <p key={i} className="text-xs text-emerald-900 flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </p>
                      ))}
                      {crop.cautions.map((c, i) => (
                        <p key={i} className="text-xs text-amber-900 flex items-start gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </p>
                      ))}
                    </div>

                    <p className="text-[11px] text-[#667b6d]">
                      Source: {crop.dataSource} ({crop.sourceDate}) • {crop.marketNote}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#ece6d5]">
                    <button
                      type="button"
                      onClick={() => toggleCompare(crop.slug)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        isSelectedCompare
                          ? 'bg-amber-100 border-amber-300 text-amber-950'
                          : 'bg-white border-[#d6ceb8] text-[#465e50]'
                      }`}
                    >
                      {isSelectedCompare ? 'In Comparison' : 'Compare'}
                    </button>

                    <button
                      type="button"
                      onClick={() => saveSelectedAsPlan(crop)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#14452f] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0f3322]"
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" /> Save Crop Plan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
