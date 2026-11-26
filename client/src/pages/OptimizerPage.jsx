import { useEffect, useState } from 'react';
import { Calculator, BookmarkCheck, Info, Trash2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner, PageHeader } from '../components/ui/UiKit';

export default function OptimizerPage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    season: 'Rabi',
    constraintType: 'budget',
    budget: 70000,
    landAcres: 4,
    waterBudgetMm: 2200,
    parcelSizeAcres: 1,
  });
  const [optResult, setOptResult] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [planTitle, setPlanTitle] = useState('Rabi Optimal Crop Portfolio');
  const [running, setRunning] = useState(false);

  // Interactive Profit Calculator state
  const [calc, setCalc] = useState({
    acres: 2,
    seed: 2200,
    fertilizer: 3600,
    labor: 5200,
    irrigation: 2400,
    machinery: 4200,
    other: 1400,
    yieldQuintalsPerAcre: 20,
    pricePerQuintal: 2275,
  });

  const loadPlans = () => {
    apiRequest('/plans')
      .then((d) => setSavedPlans(d.plans || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const costPerAcre =
    Number(calc.seed) +
    Number(calc.fertilizer) +
    Number(calc.labor) +
    Number(calc.irrigation) +
    Number(calc.machinery) +
    Number(calc.other);
  const totalCalcCost = Math.round(costPerAcre * Number(calc.acres));
  const totalCalcRev = Math.round(Number(calc.yieldQuintalsPerAcre) * Number(calc.pricePerQuintal) * Number(calc.acres));
  const totalCalcProfit = totalCalcRev - totalCalcCost;

  const handleOptimize = async (e) => {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await apiRequest('/plans/optimize', {
        method: 'POST',
        body: {
          ...form,
          budget: Number(form.budget),
          landAcres: Number(form.landAcres),
          waterBudgetMm: form.constraintType === 'multi_heuristic' ? Number(form.waterBudgetMm) : null,
          parcelSizeAcres: Number(form.parcelSizeAcres),
        },
      });
      setOptResult(res);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setRunning(false);
    }
  };

  const handleSaveOptimizedPlan = async () => {
    if (!optResult || optResult.primaryPlan.selectedCrops.length === 0) return;
    try {
      await apiRequest('/plans', {
        method: 'POST',
        body: {
          title: planTitle || `${optResult.season} Optimized Plan`,
          season: optResult.season,
          inputs: {
            budget: Number(form.budget),
            landAcres: Number(form.landAcres),
            waterBudgetMm: form.constraintType === 'multi_heuristic' ? Number(form.waterBudgetMm) : null,
            constraintType: optResult.constraintType,
          },
          algorithm: optResult.recommendedAlgorithm,
          selectedCrops: optResult.primaryPlan.selectedCrops,
          estimates: optResult.primaryPlan.estimates,
          comparison: {
            greedyProfit: optResult.comparison.greedy.estimates.totalProfit,
            knapsackProfit: optResult.comparison.knapsackDP.estimates.totalProfit,
          },
          assumptions: optResult.assumptions,
        },
      });
      addToast('Optimized crop plan saved!');
      loadPlans();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await apiRequest(`/plans/${id}`, { method: 'DELETE' });
      addToast('Saved plan removed.');
      loadPlans();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const algoChartData = optResult
    ? [
        {
          algorithm: 'Greedy Baseline',
          profit: optResult.comparison.greedy.estimates.totalProfit,
          cost: optResult.comparison.greedy.estimates.totalCost,
        },
        {
          algorithm: '0/1 Knapsack DP',
          profit: optResult.comparison.knapsackDP.estimates.totalProfit,
          cost: optResult.comparison.knapsackDP.estimates.totalCost,
        },
        ...(optResult.comparison.multiHeuristic
          ? [
              {
                algorithm: 'Multi-Constraint',
                profit: optResult.comparison.multiHeuristic.estimates.totalProfit,
                cost: optResult.comparison.multiHeuristic.estimates.totalCost,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module C • Algorithms & Economics"
        title="Crop Profit Calculator & Resource Optimizer"
        subtitle="Compare Greedy baseline vs exact 0/1 Knapsack Dynamic Programming for single-resource constraints, or test the Multi-Constraint Heuristic."
      />

      <DisclaimerBanner />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Optimization Form */}
        <form onSubmit={handleOptimize} className="xl:col-span-7 agri-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#143322]">Portfolio Optimization Engine</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Season</label>
              <select
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="Rabi">Rabi</option>
                <option value="Kharif">Kharif</option>
                <option value="Zaid">Zaid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Constraint Mode</label>
              <select
                value={form.constraintType}
                onChange={(e) => setForm({ ...form, constraintType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="budget">Single Constraint: Budget (0/1 Knapsack DP)</option>
                <option value="land">Single Constraint: Land Acres (0/1 Knapsack DP)</option>
                <option value="multi_heuristic">Multi-Constraint Heuristic (Budget + Land + Water)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Budget Cap (₹)</label>
              <input
                type="number"
                min="5000"
                step="1000"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Available Land (Acres)</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={form.landAcres}
                onChange={(e) => setForm({ ...form, landAcres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Parcel Lot Size (Acres)</label>
              <select
                value={form.parcelSizeAcres}
                onChange={(e) => setForm({ ...form, parcelSizeAcres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="0.5">0.5 acre lots</option>
                <option value="1">1.0 acre lots</option>
                <option value="2">2.0 acre lots</option>
              </select>
            </div>

            {form.constraintType === 'multi_heuristic' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Water Cap (mm·acres)</label>
                <input
                  type="number"
                  min="200"
                  step="100"
                  value={form.waterBudgetMm}
                  onChange={(e) => setForm({ ...form, waterBudgetMm: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={running}
            className="w-full py-3 rounded-xl bg-[#14452f] hover:bg-[#0f3322] text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Calculator className="h-4 w-4" />
            <span>{running ? 'Running DP & Greedy...' : 'Run Optimization & Compare Algorithms'}</span>
          </button>
        </form>

        {/* Right: Interactive Per-Acre Profit Calculator */}
        <div className="xl:col-span-5 agri-card p-6 space-y-4 bg-[#faf7ee]">
          <h2 className="font-display text-xl font-bold text-[#143322]">Quick Profit Calculator</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              ['acres', 'Area (ac)'],
              ['seed', 'Seed ₹/ac'],
              ['fertilizer', 'Fertilizer ₹/ac'],
              ['labor', 'Labor ₹/ac'],
              ['irrigation', 'Irrigation ₹/ac'],
              ['machinery', 'Machinery ₹/ac'],
              ['other', 'Other ₹/ac'],
              ['yieldQuintalsPerAcre', 'Yield (qtl/ac)'],
              ['pricePerQuintal', 'Price ₹/qtl'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block font-semibold text-[#5b7163] mb-1">{label}</label>
                <input
                  type="number"
                  value={calc[key]}
                  onChange={(e) => setCalc({ ...calc, [key]: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6ceb8] bg-white tabular-nums"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#e2dac5] text-center tabular-nums">
            <div className="p-2.5 rounded-xl bg-white">
              <p className="text-[10px] font-semibold uppercase text-[#5b7163]">Total Cost</p>
              <p className="font-bold text-sm text-rose-700">₹{totalCalcCost.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white">
              <p className="text-[10px] font-semibold uppercase text-[#5b7163]">Gross Revenue</p>
              <p className="font-bold text-sm">₹{totalCalcRev.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#14452f] text-white">
              <p className="text-[10px] font-semibold uppercase text-emerald-200">Net Profit</p>
              <p className="font-bold text-sm">₹{totalCalcProfit.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Optimization Output */}
      {optResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 agri-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#143322]">Recommended Crop Portfolio</h2>
                  <p className="text-xs text-[#5b7163]">
                    Primary Engine: <strong className="uppercase">{optResult.recommendedAlgorithm.replace('_', ' ')}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-[#d6ceb8] text-xs bg-white"
                    placeholder="Plan title"
                  />
                  <button
                    onClick={handleSaveOptimizedPlan}
                    className="px-3.5 py-2 rounded-xl bg-[#14452f] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" /> Save Plan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
                <div className="rounded-xl bg-[#faf7ee] p-3">
                  <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Total Cost</p>
                  <p className="font-bold text-base">₹{optResult.primaryPlan.estimates.totalCost.toLocaleString('en-IN')}</p>
                </div>
                <div className="rounded-xl bg-[#faf7ee] p-3">
                  <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Land Used</p>
                  <p className="font-bold text-base">{optResult.primaryPlan.estimates.usedAcres} ac</p>
                </div>
                <div className="rounded-xl bg-[#faf7ee] p-3">
                  <p className="text-[10px] uppercase text-[#5b7163] font-semibold">Gross Revenue</p>
                  <p className="font-bold text-base">₹{optResult.primaryPlan.estimates.totalRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div className="rounded-xl bg-[#14452f] text-white p-3">
                  <p className="text-[10px] uppercase text-emerald-200 font-semibold">Est. Profit</p>
                  <p className="font-bold text-base">₹{optResult.primaryPlan.estimates.totalProfit.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#e2dac5] text-xs uppercase text-[#5b7163]">
                      <th className="py-2">Crop</th>
                      <th className="py-2">Acres</th>
                      <th className="py-2">Est. Cost</th>
                      <th className="py-2">Est. Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece6d5] tabular-nums">
                    {optResult.primaryPlan.selectedCrops.map((c) => (
                      <tr key={c.slug || c.cropName}>
                        <td className="py-2.5 font-semibold text-[#143322]">{c.cropName}</td>
                        <td className="py-2.5">{c.allocatedAcres} ac</td>
                        <td className="py-2.5">₹{c.estimatedCost.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 font-bold text-emerald-800">₹{c.estimatedProfit.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl bg-[#eff5f1] border border-[#cde0d3] p-3.5 space-y-1.5 text-xs text-[#1d4630]">
                <p className="font-bold flex items-center gap-1.5">
                  <Info className="h-4 w-4" /> Model Scope & Explicit Assumptions
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  {optResult.assumptions.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 agri-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#143322]">Algorithm Comparison</h2>
              <p className="text-xs text-[#5b7163]">
                DP Advantage over Greedy (single-resource):{' '}
                <strong className="text-[#14452f]">
                  +₹{Math.max(0, optResult.comparison.profitGainOverGreedy).toLocaleString('en-IN')}
                </strong>
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={algoChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd0" />
                    <XAxis dataKey="algorithm" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                    <Bar dataKey="profit" name="Predicted Net Profit" fill="#14452f" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="cost" name="Total Cost" fill="#d98a1e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved Plans */}
      {savedPlans.length > 0 && (
        <div className="agri-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#143322]">Saved Crop Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPlans.map((pl) => (
              <div key={pl._id} className="rounded-2xl border border-[#e2dac5] bg-[#faf7ee] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                      {pl.season} • {pl.algorithm}
                    </span>
                    <button onClick={() => handleDeletePlan(pl._id)} className="text-rose-600 hover:text-rose-800">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#143322] mt-2">{pl.title}</h3>
                  <p className="text-xs text-[#5b7163] mt-1">
                    {pl.selectedCrops?.map((c) => `${c.cropName.split('(')[0].trim()} (${c.allocatedAcres} ac)`).join(', ')}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-[#e5dfd0] tabular-nums">
                  <span>Cost: ₹{pl.estimates?.totalCost?.toLocaleString('en-IN')}</span>
                  <span className="text-emerald-800">Profit: ₹{pl.estimates?.totalProfit?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
