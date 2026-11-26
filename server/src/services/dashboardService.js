import { Plot } from '../models/Plot.js';
import { CropPlan } from '../models/CropPlan.js';
import { SoilRecord } from '../models/SoilRecord.js';
import { DiseaseCheck } from '../models/DiseaseCheck.js';
import { ProduceListing } from '../models/ProduceListing.js';
import { Order } from '../models/Order.js';
import { RentalBooking } from '../models/RentalBooking.js';
import { Equipment } from '../models/Equipment.js';

export async function getDashboardSummary(user) {
  const userId = user._id;

  const [plots, plans, soilRecords, diseaseChecks, listings, orders, rentals, ownedEquipment] = await Promise.all([
    Plot.find({ ownerId: userId, archived: false }).sort({ createdAt: -1 }).lean(),
    CropPlan.find({ ownerId: userId }).sort({ createdAt: -1 }).limit(10).lean(),
    SoilRecord.find({ ownerId: userId }).sort({ testDate: -1 }).limit(15).lean(),
    DiseaseCheck.find({ ownerId: userId }).sort({ createdAt: -1 }).limit(10).lean(),
    ProduceListing.find({ sellerId: userId }).sort({ createdAt: -1 }).limit(15).lean(),
    Order.find({ $or: [{ buyerId: userId }, { sellerId: userId }] })
      .populate('listingId', 'crop unit price')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
    RentalBooking.find({ $or: [{ farmerId: userId }, { ownerId: userId }] })
      .populate('equipmentId', 'title category location')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
    Equipment.find({ ownerId: userId }).sort({ createdAt: -1 }).lean(),
  ]);

  const totalAcres = plots.reduce((sum, p) => sum + (p.unit === 'hectares' ? p.area * 2.471 : p.area), 0);
  const latestPlan = plans[0] || null;
  const totalEstimatedProfit = plans.reduce((sum, pl) => sum + (pl.estimates?.totalProfit || 0), 0);

  // Build chart datasets strictly from real persisted records
  const planComparisonChart = plans.slice(0, 6).map((pl) => ({
    name: pl.title.length > 18 ? `${pl.title.slice(0, 16)}…` : pl.title,
    cost: pl.estimates?.totalCost || 0,
    revenue: pl.estimates?.totalRevenue || 0,
    profit: pl.estimates?.totalProfit || 0,
  }));

  const soilTrendChart = [...soilRecords]
    .reverse()
    .slice(-8)
    .map((sr) => ({
      date: new Date(sr.testDate || sr.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      crop: sr.crop,
      N: sr.readings?.N || 0,
      P: sr.readings?.P || 0,
      K: sr.readings?.K || 0,
      pH: sr.readings?.pH || 0,
    }));

  const cropProfitChart = latestPlan
    ? (latestPlan.selectedCrops || []).map((c) => ({
        crop: c.cropName.split('(')[0].trim(),
        cost: c.estimatedCost,
        revenue: c.estimatedRevenue,
        profit: c.estimatedProfit,
      }))
    : [];

  // Contextual alerts strictly derived from real database states (never fabricated weather alerts)
  const alerts = [];
  const pendingOrders = orders.filter((o) => o.sellerId.toString() === userId.toString() && o.status === 'requested');
  if (pendingOrders.length > 0) {
    alerts.push({
      id: 'pending-orders',
      type: 'marketplace',
      severity: 'info',
      message: `You have ${pendingOrders.length} incoming produce order enquiry/request awaiting response.`,
    });
  }

  const pendingRentals = rentals.filter((r) => r.ownerId.toString() === userId.toString() && r.status === 'requested');
  if (pendingRentals.length > 0) {
    alerts.push({
      id: 'pending-rentals',
      type: 'rental',
      severity: 'info',
      message: `You have ${pendingRentals.length} equipment rental booking request(s) awaiting approval.`,
    });
  }

  const lowConfChecks = diseaseChecks.filter((d) => d.topPrediction?.isLowConfidence);
  if (lowConfChecks.length > 0) {
    alerts.push({
      id: 'low-conf-disease',
      type: 'disease',
      severity: 'warning',
      message: `${lowConfChecks.length} recent disease screening(s) had low confidence — local KVK expert review recommended.`,
    });
  }

  const plotsMissingSoil = plots.filter((p) => p.pH === null || p.N === null);
  if (plotsMissingSoil.length > 0) {
    alerts.push({
      id: 'missing-soil',
      type: 'soil',
      severity: 'warning',
      message: `${plotsMissingSoil.length} plot(s) are missing soil pH or N/P/K readings. Add soil test values for sharper crop & fertilizer guidance.`,
    });
  }

  return {
    user: {
      id: user._id,
      name: user.name,
      role: user.role,
      region: user.region,
      language: user.language,
    },
    counts: {
      plots: plots.length,
      totalAcres: +totalAcres.toFixed(2),
      savedPlans: plans.length,
      soilRecords: soilRecords.length,
      diseaseChecks: diseaseChecks.length,
      activeListings: listings.filter((l) => l.status === 'active').length,
      orders: orders.length,
      rentals: rentals.length,
      ownedEquipment: ownedEquipment.length,
      totalEstimatedProfit,
    },
    charts: {
      planComparisonChart,
      soilTrendChart,
      cropProfitChart,
    },
    recent: {
      plots: plots.slice(0, 4),
      plans: plans.slice(0, 4),
      soilRecords: soilRecords.slice(0, 4),
      diseaseChecks: diseaseChecks.slice(0, 4),
      orders: orders.slice(0, 5),
      rentals: rentals.slice(0, 5),
    },
    alerts,
    weatherNotice: {
      status: 'not_configured',
      message: 'Live weather & mandi feed provider is not connected; showing verified plot, plan, soil, and transaction alerts only.',
    },
  };
}
