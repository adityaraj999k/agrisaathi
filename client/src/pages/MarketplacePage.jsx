import { useEffect, useState } from 'react';
import { Store, Plus, Search, ShoppingBag, Star, Check, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState, LoadingCards, PageHeader, StatusPill } from '../components/ui/UiKit';

export default function MarketplacePage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ crop: '', region: '', sort: 'newest' });
  const [showCreate, setShowCreate] = useState(false);
  const [orderModal, setOrderModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);

  const [newListing, setNewListing] = useState({
    crop: '',
    variety: '',
    quantity: 15,
    unit: 'quintal',
    price: 2400,
    availabilityDate: new Date().toISOString().slice(0, 10),
    qualityDescription: '',
    region: user?.region || 'Punjab',
  });

  const [orderForm, setOrderForm] = useState({ quantity: 5, offeredPricePerUnit: '', message: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const loadMarketplace = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.crop) qs.set('crop', filters.crop);
      if (filters.region) qs.set('region', filters.region);
      qs.set('sort', filters.sort);

      const [lRes, oRes] = await Promise.all([
        apiRequest(`/listings?${qs.toString()}`),
        apiRequest('/orders'),
      ]);
      setListings(lRes.listings || []);
      setOrders(oRes.orders || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketplace();
  }, [filters.sort]);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/listings', {
        method: 'POST',
        body: {
          ...newListing,
          quantity: Number(newListing.quantity),
          price: Number(newListing.price),
        },
      });
      addToast('Produce listing published!');
      setShowCreate(false);
      loadMarketplace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: {
          listingId: orderModal._id,
          quantity: Number(orderForm.quantity),
          offeredPricePerUnit: orderForm.offeredPricePerUnit ? Number(orderForm.offeredPricePerUnit) : orderModal.price,
          message: orderForm.message,
        },
      });
      addToast('Order enquiry sent to farmer!');
      setOrderModal(null);
      loadMarketplace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      addToast(`Order marked ${status}.`);
      loadMarketplace();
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
          targetType: 'order',
          transactionRef: reviewModal._id,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
        },
      });
      addToast('Thank you! Transaction review submitted.');
      setReviewModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const canListProduce = user?.role === 'farmer' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module F • Direct Farmer-to-Buyer Trade"
        title="Produce Marketplace & Orders"
        subtitle="Browse fresh farm produce, send purchase enquiries/offers, and manage order lifecycle transparently (MVP enquiry workflow)."
        actions={
          canListProduce && (
            <button
              onClick={() => setShowCreate((s) => !s)}
              className="px-4 py-2.5 rounded-xl bg-[#14452f] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0f3322]"
            >
              <Plus className="h-4 w-4" /> List Produce
            </button>
          )
        }
      />

      {showCreate && (
        <form onSubmit={handleCreateListing} className="agri-card p-6 space-y-4 border-2 border-[#1b5e3f]/25">
          <h2 className="font-display text-xl font-bold text-[#143322]">Publish Produce Listing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Crop / Product *</label>
              <input
                required
                value={newListing.crop}
                onChange={(e) => setNewListing({ ...newListing, crop: e.target.value })}
                placeholder="e.g., Wheat HD-2967"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Quantity *</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={newListing.quantity}
                onChange={(e) => setNewListing({ ...newListing, quantity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Unit</label>
              <select
                value={newListing.unit}
                onChange={(e) => setNewListing({ ...newListing, unit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="quintal">Quintal</option>
                <option value="kg">Kg</option>
                <option value="ton">Ton</option>
                <option value="crate">Crate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Asking Price (₹/unit) *</label>
              <input
                type="number"
                min="1"
                required
                value={newListing.price}
                onChange={(e) => setNewListing({ ...newListing, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Available From *</label>
              <input
                type="date"
                required
                value={newListing.availabilityDate}
                onChange={(e) => setNewListing({ ...newListing, availabilityDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Region (Approx.) *</label>
              <input
                required
                value={newListing.region}
                onChange={(e) => setNewListing({ ...newListing, region: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Quality & Moisture Notes</label>
              <input
                value={newListing.qualityDescription}
                onChange={(e) => setNewListing({ ...newListing, qualityDescription: e.target.value })}
                placeholder="Moisture %, cleaning status, pickup notes"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl border border-[#cfc6ad] text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold">
              Publish Listing
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="agri-card p-4 flex flex-wrap items-center gap-3">
        <input
          value={filters.crop}
          onChange={(e) => setFilters({ ...filters, crop: e.target.value })}
          placeholder="Search crop (e.g., Basmati, Moong)..."
          className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        />
        <input
          value={filters.region}
          onChange={(e) => setFilters({ ...filters, region: e.target.value })}
          placeholder="Filter region..."
          className="w-44 px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        />
        <select
          value={filters.sort}
          onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
          className="px-3.5 py-2 rounded-xl border border-[#d6ceb8] bg-white text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="availability">Earliest Available</option>
        </select>
        <button
          onClick={loadMarketplace}
          className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Search className="h-4 w-4" /> Search
        </button>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <LoadingCards count={3} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No matching produce listings"
          description="Try clearing search filters or publish a new crop listing if you are a farmer."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {listings.map((item) => {
            const isMine = item.sellerId?._id === user?.id || item.sellerId === user?.id;
            return (
              <div key={item._id} className="agri-card agri-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#143322]">{item.crop}</h3>
                      <p className="text-xs text-[#5b7163]">
                        {item.sellerId?.name || 'Farmer'} • {item.region}
                      </p>
                    </div>
                    <StatusPill status={item.status} />
                  </div>

                  <div className="flex items-baseline justify-between bg-[#faf7ee] p-3 rounded-xl tabular-nums">
                    <div>
                      <span className="font-display text-2xl font-bold text-[#14452f]">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-[#5b7163]"> / {item.unit}</span>
                    </div>
                    <span className="text-xs font-bold text-[#354c3d]">
                      {item.quantityRemaining} {item.unit} left
                    </span>
                  </div>

                  {item.qualityDescription && <p className="text-xs text-[#4a6152] leading-relaxed">{item.qualityDescription}</p>}
                  <p className="text-[11px] text-[#667b6d]">
                    Available from {new Date(item.availabilityDate).toLocaleDateString('en-IN')}
                  </p>
                </div>

                {!isMine && item.status === 'active' && (
                  <button
                    onClick={() => {
                      setOrderModal(item);
                      setOrderForm({ quantity: Math.min(5, item.quantityRemaining), offeredPricePerUnit: item.price, message: '' });
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#14452f] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#0f3322]"
                  >
                    <ShoppingBag className="h-4 w-4" /> Send Enquiry / Place Order
                  </button>
                )}
                {isMine && (
                  <span className="text-center text-xs font-semibold text-[#5b7163] py-1.5 rounded-xl bg-[#f4f0e4]">
                    Your Listing
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Orders & Enquiries */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#143322]">My Enquiries & Orders</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-[#5b7163]">No orders or enquiries yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => {
              const isSeller = ord.sellerId?._id === user?.id || ord.sellerId === user?.id;
              return (
                <div key={ord._id} className="rounded-2xl border border-[#e2dac5] bg-[#faf7ee] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-bold text-base text-[#143322]">{ord.listingId?.crop || 'Produce'}</h3>
                      <StatusPill status={ord.status} />
                    </div>
                    <p className="text-xs text-[#4a6152] tabular-nums">
                      Qty: <strong>{ord.quantity} {ord.listingId?.unit}</strong> • Offer: <strong>₹{ord.offeredPricePerUnit}</strong>/{ord.listingId?.unit} •{' '}
                      {isSeller ? `Buyer: ${ord.buyerId?.name}` : `Seller: ${ord.sellerId?.name}`}
                    </p>
                    {ord.message && <p className="text-xs text-[#5b7163] italic">“{ord.message}”</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isSeller && ord.status === 'requested' && (
                      <>
                        <button
                          onClick={() => updateOrderStatus(ord._id, 'accepted')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => updateOrderStatus(ord._id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                    {ord.status === 'accepted' && (
                      <>
                        <button
                          onClick={() => updateOrderStatus(ord._id, 'completed')}
                          className="px-3 py-1.5 rounded-xl bg-[#14452f] text-white text-xs font-semibold"
                        >
                          Mark Completed
                        </button>
                        <button
                          onClick={() => updateOrderStatus(ord._id, 'cancelled')}
                          className="px-3 py-1.5 rounded-xl border border-[#cfc6ad] text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {ord.status === 'completed' && (
                      <button
                        onClick={() => setReviewModal(ord)}
                        className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Star className="h-3.5 w-3.5" /> Leave Review
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Modal */}
      {orderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handlePlaceOrder} className="agri-card max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#143322]">Enquire / Order: {orderModal.crop}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">
                  Quantity (max {orderModal.quantityRemaining} {orderModal.unit})
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max={orderModal.quantityRemaining}
                  required
                  value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Offered Price (₹/{orderModal.unit})</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={orderForm.offeredPricePerUnit}
                  onChange={(e) => setOrderForm({ ...orderForm, offeredPricePerUnit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Pickup / Inspection Message</label>
                <textarea
                  rows="2"
                  value={orderForm.message}
                  onChange={(e) => setOrderForm({ ...orderForm, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOrderModal(null)} className="px-4 py-2 rounded-xl border border-[#cfc6ad] text-sm font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold">
                Submit Enquiry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={submitReview} className="agri-card max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#143322]">Rate Completed Transaction</h3>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Rating (1 to 5)</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
              >
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Good</option>
                <option value="3">3 — Satisfactory</option>
                <option value="2">2 — Fair</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#465e50] mb-1">Comment</label>
              <textarea
                rows="3"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#d6ceb8] bg-white"
              />
            </div>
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
