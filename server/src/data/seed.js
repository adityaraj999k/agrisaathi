import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Plot } from '../models/Plot.js';
import { CropCatalog } from '../models/CropCatalog.js';
import { CropPlan } from '../models/CropPlan.js';
import { SoilRecord } from '../models/SoilRecord.js';
import { ProduceListing } from '../models/ProduceListing.js';
import { Order } from '../models/Order.js';
import { Equipment } from '../models/Equipment.js';
import { RentalBooking } from '../models/RentalBooking.js';
import { CROP_CATALOG_SEED } from './cropCatalogData.js';
import { generateSoilAdvice } from '../services/soilAdvisorService.js';
import { runCropOptimization } from '../services/optimizerService.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { fileURLToPath } from 'url';

/**
 * Idempotent seed helper — ensures crop catalog & demo accounts/records exist
 * so the platform is immediately explorable across all 4 roles.
 */
export async function ensureSeedData() {
  // Always ensure curated crop catalog exists
  const catalogCount = await CropCatalog.countDocuments();
  if (catalogCount === 0) {
    await CropCatalog.insertMany(CROP_CATALOG_SEED);
  }

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const demoPasswordHash = await bcrypt.hash('Demo@1234', 10);

  const [farmer, buyer, owner, admin] = await User.create([
    {
      name: 'Harpreet Singh Gill',
      email: 'farmer@agrisaathi.in',
      phone: '9876500001',
      passwordHash: demoPasswordHash,
      role: 'farmer',
      language: 'en',
      region: 'Punjab',
      villageOrDistrict: 'Ludhiana District',
      shareExactLocation: false,
    },
    {
      name: 'Ananya Traders & Mandi',
      email: 'buyer@agrisaathi.in',
      phone: '9876500002',
      passwordHash: demoPasswordHash,
      role: 'buyer',
      language: 'hi',
      region: 'Haryana',
      villageOrDistrict: 'Karnal Grain Market',
    },
    {
      name: 'Balwinder Agro Rentals',
      email: 'owner@agrisaathi.in',
      phone: '9876500003',
      passwordHash: demoPasswordHash,
      role: 'equipment_owner',
      language: 'pa',
      region: 'Punjab',
      villageOrDistrict: 'Jalandhar Hub',
    },
    {
      name: 'Dr. Kavita Sharma (Admin)',
      email: 'admin@agrisaathi.in',
      phone: '9876500004',
      passwordHash: demoPasswordHash,
      role: 'admin',
      language: 'en',
      region: 'Delhi NCR',
      villageOrDistrict: 'AgriSaathi Operations',
    },
  ]);

  const [plot1, plot2] = await Plot.create([
    {
      ownerId: farmer._id,
      name: 'North Canal Field',
      area: 4.5,
      unit: 'acres',
      region: 'Punjab',
      soilType: 'alluvial',
      pH: 7.2,
      N: 245,
      P: 18,
      K: 210,
      water: 'canal',
      season: 'Rabi',
      notes: 'Well-drained alluvial soil near Bhakra distributary.',
    },
    {
      ownerId: farmer._id,
      name: 'South Tubewell Plot',
      area: 2.5,
      unit: 'acres',
      region: 'Punjab',
      soilType: 'loamy',
      pH: 6.8,
      N: 195,
      P: 9,
      K: 155,
      water: 'tubewell',
      season: 'Kharif',
      notes: 'Suitable for maize, summer moong, or vegetables.',
    },
  ]);

  const catalog = await CropCatalog.find().lean();
  const optResult = runCropOptimization(catalog, {
    season: 'Rabi',
    constraintType: 'budget',
    budget: 90000,
    landAcres: 4.5,
    parcelSizeAcres: 1,
  });

  await CropPlan.create({
    ownerId: farmer._id,
    plotId: plot1._id,
    title: 'Rabi 2026 Optimized Mix (Demo)',
    season: 'Rabi',
    inputs: { budget: 90000, landAcres: 4.5, constraintType: 'budget' },
    algorithm: 'knapsack_dp',
    selectedCrops: optResult.primaryPlan.selectedCrops,
    estimates: optResult.primaryPlan.estimates,
    comparison: {
      greedyProfit: optResult.comparison.greedy.estimates.totalProfit,
      knapsackProfit: optResult.comparison.knapsackDP.estimates.totalProfit,
    },
    assumptions: optResult.assumptions,
    notes: 'Sample saved optimization plan for North Canal Field.',
  });

  const soilAdvice1 = generateSoilAdvice({
    crop: 'Wheat',
    soilType: 'alluvial',
    pH: 7.2,
    N: 245,
    P: 18,
    K: 210,
    units: 'kg/ha',
  });
  const soilAdvice2 = generateSoilAdvice({
    crop: 'Maize',
    soilType: 'loamy',
    pH: 6.8,
    N: 215,
    P: 11,
    K: 170,
    units: 'kg/ha',
  });

  await SoilRecord.create([
    {
      ownerId: farmer._id,
      plotId: plot1._id,
      crop: 'Wheat',
      soilType: 'alluvial',
      testDate: new Date(Date.now() - 45 * 86400000),
      units: 'kg/ha',
      readings: { pH: 7.2, N: 245, P: 18, K: 210 },
      advisorOutput: soilAdvice1,
    },
    {
      ownerId: farmer._id,
      plotId: plot2._id,
      crop: 'Maize',
      soilType: 'loamy',
      testDate: new Date(Date.now() - 12 * 86400000),
      units: 'kg/ha',
      readings: { pH: 6.8, N: 195, P: 9, K: 155 },
      advisorOutput: soilAdvice2,
    },
  ]);

  const [listing1] = await ProduceListing.create([
    {
      sellerId: farmer._id,
      crop: 'Basmati Paddy 1121',
      variety: 'Grade-A Dry',
      quantity: 45,
      quantityRemaining: 45,
      unit: 'quintal',
      price: 3550,
      availabilityDate: new Date(Date.now() + 3 * 86400000),
      qualityDescription: '13% moisture, machine-cleaned, ready for direct pickup from Ludhiana block.',
      region: 'Punjab (Ludhiana)',
      status: 'active',
    },
    {
      sellerId: farmer._id,
      crop: 'Summer Moong',
      variety: 'SML-668',
      quantity: 12,
      quantityRemaining: 12,
      unit: 'quintal',
      price: 8400,
      availabilityDate: new Date(Date.now() + 7 * 86400000),
      qualityDescription: 'Bold green grain, minimal split seeds, chemical-free sun dried.',
      region: 'Punjab (Ludhiana)',
      status: 'active',
    },
  ]);

  await Order.create({
    buyerId: buyer._id,
    sellerId: farmer._id,
    listingId: listing1._id,
    quantity: 10,
    offeredPricePerUnit: 3500,
    message: 'Interested in 10 quintals with moisture inspection at farm gate.',
    status: 'requested',
    timeline: [{ status: 'requested', note: 'Initial buyer enquiry placed', actorId: buyer._id }],
  });

  const [equip1] = await Equipment.create([
    {
      ownerId: owner._id,
      category: 'tractor',
      title: 'Mahindra Arjun Novo 605 DI (57 HP)',
      modelDescription: '4WD heavy-duty tractor suitable for rotavator, laser leveler, and trolley haulage.',
      hourlyRate: 750,
      dailyRate: 4200,
      location: 'Ludhiana / Jalandhar Corridor, Punjab',
      availabilityNote: '6 AM – 8 PM daily; advance booking preferred.',
      terms: 'Includes trained operator; diesel borne by renter.',
      status: 'available',
    },
    {
      ownerId: owner._id,
      category: 'laser_leveler',
      title: 'Trimble Laser Land Leveler + Attachment',
      modelDescription: 'Precision laser leveler reducing irrigation water usage by 20–25%.',
      hourlyRate: 950,
      dailyRate: 5600,
      location: 'Ludhiana District, Punjab',
      availabilityNote: 'Available for pre-sowing Rabi/Kharif preparation.',
      terms: 'Requires 50+ HP tractor or rented as combo.',
      status: 'available',
    },
    {
      ownerId: owner._id,
      category: 'seed_drill',
      title: 'Happy Seeder / Zero-Till Seed Drill (11-Tyne)',
      modelDescription: 'Direct wheat sowing in paddy residue without stubble burning.',
      hourlyRate: 650,
      dailyRate: 3600,
      location: 'Karnal & Ambala, Haryana',
      availabilityNote: 'Peak Rabi window open.',
      terms: '24-hour cancellation notice required.',
      status: 'available',
    },
  ]);

  const start = new Date(Date.now() + 5 * 86400000);
  const end = new Date(Date.now() + 6 * 86400000);
  await RentalBooking.create({
    farmerId: farmer._id,
    equipmentId: equip1._id,
    ownerId: owner._id,
    startDate: start,
    endDate: end,
    rateType: 'daily',
    estimatedUnits: 2,
    totalEstimatedCost: 8400,
    purpose: 'Pre-sowing deep ploughing for North Canal Field.',
    status: 'approved',
    timeline: [
      { status: 'requested', note: 'Booking requested by farmer', actorId: farmer._id },
      { status: 'approved', note: 'Confirmed by equipment owner', actorId: owner._id },
    ],
  });

  console.log('[seed] Demo data populated successfully.');
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  connectDatabase()
    .then(() => ensureSeedData())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
