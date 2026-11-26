import { useEffect, useState } from 'react';
import { Tractor, Plus, Search, Calendar, Check, X, Star } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState, LoadingCards, PageHeader, StatusPill } from '../components/ui/UiKit';

export default function EquipmentRentalPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [equipment, setEquipment] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', location: '', maxDailyRate: '' });
  const [showCreate, setShowCreate] = useState(false);
  const [bookModal, setBookModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);

  const [newEquip, setNewEquip] = useState({
    category: 'tractor',
    title: '',
    modelDescription: '',
    hourlyRate: 700,
    dailyRate: 4000,
    location: user?.region || 'Punjab',
    availabilityNote: 'Available 6 AM – 8 PM',
    terms: 'Operator optional; fuel billed separately.',
  });

  const [bookForm, setBookForm] = useState({
    startDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    rateType: 'daily',
    estimatedUnits: 4,
    purpose: '',
  });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.category) qs.set('category', filters.category);
      if (filters.location) qs.set('location', filters.location);
      if (filters.maxDailyRate) qs.set('maxDailyRate', filters.maxDailyRate);

      const [eRes, bRes] = await Promise.all([
        apiRequest(`/equipment?${qs.toString()}`),
        apiRequest('/rentals'),
      ]);
      setEquipment(eRes.equipment || []);
      setBookings(bRes.bookings || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filters.category]);

  const handleCreateEquipment = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/equipment', {
        method: 'POST',
        body: {
          ...newEquip,
          hourlyRate: Number(newEquip.hourlyRate),
          dailyRate: Number(newEquip.dailyRate),
        },
      });
      addToast('Machinery listed for rental!');
      setShowCreate(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRequestBooking = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/rentals', {
        method: 'POST',
        body: {
          equipmentId: bookModal._id,
          startDate: bookForm.startDate,
          endDate: bookForm.endDate,
          rateType: bookForm.rateType,
          estimatedUnits: bookForm.rateType === 'hourly' ? Number(bookForm.estimatedUnits) : undefined,
          purpose: bookForm.purpose,
        },
      });
      addToast('Rental booking request submitted!');
      setBookModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await apiRequest(`/rentals/${id}/status`, { method: 'PATCH', body: { status } });
      addToast(`Booking marked ${status}.`);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: {
          targetType: 'rental',
          transactionRef: reviewModal._id,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
        },
      });
      addToast('Rental review submitted.');
      setReviewModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const canAddEquipment = user?.role === 'equipment_owner' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module G • Farm Machinery Sharing"
        title="Farm Equipment Rental"
        subtitle="Discover nearby tractors, laser levelers, and seed drills with automatic schedule-conflict protection."
        actions={
          canAddEquipment && (
            <button
              onClick={() => setShowCreate((s) => !s)}
              className="px-4 py-2.5 rounded-xl bg-[#14452f] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0f3322]"
            >
              <Plus className="h-4 w-4" /> Register Machinery
            </button>
          )
        }
      />

      {showCreate && (
        <form onSubmit={handleCreateEquipment} className="agri-card p-6 space-y-4 border-2 border-[#1b5e3f]/25">
          <h2 className="font-display text-xl font-bold text-[#143322]">List Farm Equipment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Category</label>
              <select
                value={newEquip.category}
                onChange={(e) => setNewEquip({ ...newEquip, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="tractor">Tractor</option>
                <option value="harvester">Harvester</option>
                <option value="rotavator">Rotavator</option>
                <option value="seed_drill">Seed Drill / Happy Seeder</option>
                <option value="laser_leveler">Laser Leveler</option>
                <option value="sprayer">Sprayer</option>
                <option value="irrigation_pump">Irrigation Pump</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Title / Model *</label>
              <input
                required
                value={newEquip.title}
                onChange={(e) => setNewEquip({ ...newEquip, title: e.target.value })}
                placeholder="e.g., John Deere 5310 (55 HP)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Location *</label>
              <input
                required
                value={newEquip.location}
                onChange={(e) => setNewEquip({ ...newEquip, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Hourly Rate (₹) *</label>
              <input
                type="number"
                min="50"
                required
                value={newEquip.hourlyRate}
                onChange={(e) => setNewEquip({ ...newEquip, hourlyRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Daily Rate (₹) *</label>
              <input
                type="number"
                min="200"
                required
                value={newEquip.dailyRate}
                onChange={(e) => setNewEquip({ ...newEquip, dailyRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Description & Terms</label>
              <input
                value={newEquip.modelDescription}
                onChange={(e) => setNewEquip({ ...newEquip, modelDescription: e.target.value })}
                placeholder="Horsepower, attachments, operator terms..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl border border-[#cfc6ad] text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold">
              Save Equipment
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="agri-card p-4 flex flex-wrap items-center gap-3">
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        >
          <option value="">All Categories</option>
          <option value="tractor">Tractor</option>
          <option value="laser_leveler">Laser Leveler</option>
          <option value="seed_drill">Seed Drill</option>
          <option value="rotavator">Rotavator</option>
          <option value="harvester">Harvester</option>
        </select>
        <input
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          placeholder="Search location..."
          className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        />
        <input
          type="number"
          value={filters.maxDailyRate}
          onChange={(e) => setFilters({ ...filters, maxDailyRate: e.target.value })}
          placeholder="Max ₹/day"
          className="w-36 px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        />
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Search className="h-4 w-4" /> Filter
        </button>
      </div>

      {/* Equipment Grid */}
      {loading ? (
        <LoadingCards count={3} />
      ) : equipment.length === 0 ? (
        <EmptyState icon={Tractor} title="No equipment matched" description="Try widening your location or rate filter." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {equipment.map((eq) => {
            const isOwner = eq.ownerId?._id === user?.id || eq.ownerId === user?.id;
            return (
              <div key={eq._id} className="agri-card agri-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#e8f2eb] text-[#14452f]">
                        {eq.category.replace('_', ' ')}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#143322] mt-2">{eq.title}</h3>
                      <p className="text-xs text-[#5b7163]">
                        {eq.ownerId?.name || 'Owner'} • {eq.location}
                      </p>
                    </div>
                    <StatusPill status={eq.status} />
                  </div>

                  <p className="text-xs text-[#4a6152] leading-relaxed">{eq.modelDescription}</p>

                  <div className="grid grid-cols-2 gap-2 bg-[#faf7ee] p-3 rounded-xl text-center tabular-nums">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-[#5b7163]">Hourly</p>
                      <p className="font-bold text-base text-[#14452f]">₹{eq.hourlyRate}/hr</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-[#5b7163]">Daily</p>
                      <p className="font-bold text-base text-[#14452f]">₹{eq.dailyRate}/day</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#667b6d]">{eq.terms}</p>
                </div>

                {!isOwner ? (
                  <button
                    onClick={() => setBookModal(eq)}
                    className="w-full py-2.5 rounded-xl bg-[#14452f] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#0f3322]"
                  >
                    <Calendar className="h-4 w-4" /> Request Rental Dates
                  </button>
                ) : (
                  <span className="text-center text-xs font-semibold text-[#5b7163] py-1.5 rounded-xl bg-[#f4f0e4]">
                    Your Registered Machine
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bookings List */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#143322]">Rental Bookings & Approvals</h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-[#5b7163]">No rental bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((bk) => {
              const isOwner = bk.ownerId?._id === user?.id || bk.ownerId === user?.id;
              return (
                <div key={bk._id} className="rounded-2xl border border-[#e2dac5] bg-[#faf7ee] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-bold text-base text-[#143322]">{bk.equipmentId?.title || 'Equipment'}</h3>
                      <StatusPill status={bk.status} />
                    </div>
                    <p className="text-xs text-[#4a6152] tabular-nums">
                      {new Date(bk.startDate).toLocaleDateString('en-IN')} → {new Date(bk.endDate).toLocaleDateString('en-IN')} • Est.{' '}
                      <strong>₹{bk.totalEstimatedCost?.toLocaleString('en-IN')}</strong> •{' '}
                      {isOwner ? `Farmer: ${bk.farmerId?.name}` : `Owner: ${bk.ownerId?.name}`}
                    </p>
                    {bk.purpose && <p className="text-xs text-[#5b7163] italic">{bk.purpose}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isOwner && bk.status === 'requested' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(bk._id, 'approved')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(bk._id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                    {bk.status === 'approved' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(bk._id, 'completed')}
                          className="px-3 py-1.5 rounded-xl bg-[#14452f] text-white text-xs font-semibold"
                        >
                          Mark Completed
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(bk._id, 'cancelled')}
                          className="px-3 py-1.5 rounded-xl border border-[#cfc6ad] text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {bk.status === 'completed' && (
                      <button
                        onClick={() => setReviewModal(bk)}
                        className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Star className="h-3.5 w-3.5" /> Rate Rental
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Request Booking Modal */}
      {bookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleRequestBooking} className="agri-card max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#143322]">Book: {bookModal.title}</h3>
            <p className="text-xs text-[#5b7163]">Overlapping pending or approved dates are automatically blocked.</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={bookForm.startDate}
                  onChange={(e) => setBookForm({ ...bookForm, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={bookForm.endDate}
                  onChange={(e) => setBookForm({ ...bookForm, endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Rate Basis</label>
              <select
                value={bookForm.rateType}
                onChange={(e) => setBookForm({ ...bookForm, rateType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="daily">Daily Rate (₹{bookModal.dailyRate}/day)</option>
                <option value="hourly">Hourly Rate (₹{bookModal.hourlyRate}/hr)</option>
              </select>
            </div>
            {bookForm.rateType === 'hourly' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Estimated Hours</label>
                <input
                  type="number"
                  min="1"
                  value={bookForm.estimatedUnits}
                  onChange={(e) => setBookForm({ ...bookForm, estimatedUnits: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Field Operation Purpose</label>
              <input
                value={bookForm.purpose}
                onChange={(e) => setBookForm({ ...bookForm, purpose: e.target.value })}
                placeholder="e.g., Laser leveling 4 acres before wheat"
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBookModal(null)} className="px-4 py-2 rounded-xl border border-[#cfc6ad] text-sm font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold">
                Request Booking
              </button>
            </div>
          </form>
        </div>
      )}

      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={submitReview} className="agri-card max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#143322]">Rate Completed Rental</h3>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
            >
              <option value="5">5 — Excellent</option>
              <option value="4">4 — Good</option>
              <option value="3">3 — Average</option>
              <option value="2">2 — Fair</option>
              <option value="1">1 — Poor</option>
            </select>
            <textarea
              rows="3"
              placeholder="Feedback on machinery condition & punctuality..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewModal(null)} className="px-4 py-2 rounded-xl border border-[#cfc6ad] text-sm font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold">
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
