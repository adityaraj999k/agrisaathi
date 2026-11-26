import { useEffect, useState } from 'react';
import { Upload, ScanLine, Trash2, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal, DisclaimerBanner, EmptyState, PageHeader } from '../components/ui/UiKit';

export default function DiseaseCheckPage() {
  const { addToast } = useToast();
  const [plots, setPlots] = useState([]);
  const [history, setHistory] = useState([]);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [cropHint, setCropHint] = useState('');
  const [plotId, setPlotId] = useState('');
  const [consentStored, setConsentStored] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [latestResult, setLatestResult] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = () => {
    apiRequest('/plots').then((d) => setPlots(d.plots || [])).catch(() => {});
    apiRequest('/disease/history').then((d) => setHistory(d.checks || [])).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) {
      addToast('Please select a JPEG, PNG, or WEBP image.', 'error');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      addToast('Image must be 5 MB or smaller.', 'error');
      return;
    }
    setFile(picked);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const clearSelection = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please upload a leaf photo first.', 'warning');
      return;
    }
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('cropHint', cropHint);
      if (plotId) formData.append('plotId', plotId);
      formData.append('consentStored', String(consentStored));

      const res = await apiRequest('/disease/check', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      const displayed = res.record || res.result;
      setLatestResult(displayed);
      addToast(res.stored ? 'Screening complete and saved to history.' : 'Screening complete (image not saved).');
      if (res.stored) loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setScanning(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/disease/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Screening record and image deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module E • AI Image Screening"
        title="Crop Leaf Disease Screening"
        subtitle="Upload a clear leaf photo for screening, confidence disclosure, and cautious educational prevention steps."
      />

      <DisclaimerBanner
        variant="warning"
        text="Important Medical/Agronomic Boundary: Automated leaf screening provides educational guidance only and never prescribes exact chemical pesticide dosages. Low-confidence results require in-person Krishi Vigyan Kendra (KVK) review."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleScan} className="lg:col-span-5 agri-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#143322]">Upload Leaf Image</h2>

          <label className="block border-2 border-dashed border-[#c9bfa4] rounded-2xl p-6 text-center cursor-pointer bg-[#faf7ee] hover:bg-[#f3eee0] transition">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
            {previewUrl ? (
              <img src={previewUrl} alt="Leaf preview" className="mx-auto max-h-52 rounded-xl object-contain" />
            ) : (
              <div className="space-y-2 py-4">
                <Upload className="h-8 w-8 mx-auto text-[#14452f]" />
                <p className="text-sm font-semibold text-[#143322]">Click to choose JPEG, PNG, or WEBP (max 5 MB)</p>
                <p className="text-xs text-[#5b7163]">Best results in bright indirect daylight against a plain background.</p>
              </div>
            )}
          </label>

          {file && (
            <div className="flex items-center justify-between text-xs bg-[#f6f3ea] px-3 py-2 rounded-xl">
              <span className="truncate font-medium">{file.name}</span>
              <button type="button" onClick={clearSelection} className="text-rose-700 font-semibold">
                Remove
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Crop Name (Optional)</label>
              <input
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                placeholder="e.g., Wheat, Tomato"
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Plot (Optional)</label>
              <select
                value={plotId}
                onChange={(e) => setPlotId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
              >
                <option value="">None</option>
                {plots.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#4a6152] bg-[#f8f5ec] p-3 rounded-xl border border-[#e5dec9]">
            <input
              type="checkbox"
              checked={consentStored}
              onChange={(e) => setConsentStored(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong>Storage consent:</strong> Save this leaf image and result to my private screening history (you can delete it anytime).
            </span>
          </label>

          <button
            type="submit"
            disabled={scanning || !file}
            className="w-full py-3 rounded-xl bg-[#14452f] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#0f3322] disabled:opacity-50"
          >
            <ScanLine className="h-4 w-4" />
            <span>{scanning ? 'Screening Image...' : 'Run Disease Screening'}</span>
          </button>
        </form>

        {/* Screening Result Panel */}
        <div className="lg:col-span-7 agri-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#143322]">Screening Result & Guidance</h2>
          {!latestResult ? (
            <EmptyState
              icon={ScanLine}
              title="No scan run yet"
              description="Upload a leaf photo on the left to inspect predicted condition classes, confidence score, and safe next steps."
            />
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-2xl p-4 border flex items-start justify-between gap-4 ${
                  latestResult.topPrediction?.isLowConfidence
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider opacity-80">Top Screening Output</p>
                  <h3 className="font-display text-2xl font-bold">{latestResult.topPrediction?.label}</h3>
                  <p className="text-xs leading-relaxed">{latestResult.topPrediction?.statusMessage}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-block px-3 py-1 rounded-xl bg-white/90 font-bold text-base tabular-nums">
                    {Math.round((latestResult.topPrediction?.confidence || 0) * 100)}%
                  </span>
                  <p className="text-[11px] mt-1 opacity-75">Confidence</p>
                </div>
              </div>

              {/* Candidate Predictions */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-[#5b7163]">Top Candidate Classes</p>
                {latestResult.predictions?.map((p, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{p.label}</span>
                      <span className="tabular-nums">{Math.round(p.confidence * 100)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#ebe5d5] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${p.isLowConfidence ? 'bg-amber-500' : 'bg-[#14452f]'}`}
                        style={{ width: `${Math.min(100, Math.round(p.confidence * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Guidance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-[#faf7ee] p-4 border border-[#e5dec9] space-y-2">
                  <p className="text-xs font-bold uppercase text-[#5b7163] flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Possible Symptoms
                  </p>
                  <ul className="text-xs space-y-1.5 text-[#364d3f] list-disc pl-4">
                    {latestResult.guidance?.symptoms?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#faf7ee] p-4 border border-[#e5dec9] space-y-2">
                  <p className="text-xs font-bold uppercase text-[#5b7163] flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> Safe Next Steps
                  </p>
                  <ul className="text-xs space-y-1.5 text-[#364d3f] list-disc pl-4">
                    {latestResult.guidance?.preventionSteps?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900 flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {latestResult.guidance?.cautionNote} • Model: <code>{latestResult.modelVersion}</code>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#143322]">Saved Screening History</h2>
        {history.length === 0 ? (
          <p className="text-sm text-[#5b7163]">No saved leaf screening records yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((item) => (
              <div key={item._id} className="rounded-2xl border border-[#e2dac5] bg-[#faf7ee] p-4 flex gap-3 items-start">
                <img
                  src={item.imageRef}
                  alt={item.originalName}
                  className="h-16 w-16 rounded-xl object-cover border border-[#d6ceb8] shrink-0 bg-white"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#143322] truncate">{item.topPrediction?.label}</p>
                  <p className="text-xs text-[#5b7163]">
                    {Math.round((item.topPrediction?.confidence || 0) * 100)}% • {new Date(item.createdAt).toLocaleDateString('en-IN')}
                  </p>
                  {item.cropHint && <p className="text-[11px] text-[#4a6152] mt-0.5">Crop: {item.cropHint}</p>}
                </div>
                <button
                  onClick={() => setDeleteTarget(item)}
                  className="text-rose-600 hover:text-rose-800 p-1"
                  title="Delete screening & image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Screening Record?"
        message="This permanently removes the uploaded leaf photo and screening history entry."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
