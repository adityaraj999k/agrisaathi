import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().trim().min(8, 'Invalid phone number').max(20).optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['farmer', 'buyer', 'equipment_owner']).default('farmer'),
  language: z.enum(['en', 'hi', 'pa']).default('en'),
  region: z.string().trim().max(80).optional().default(''),
  villageOrDistrict: z.string().trim().max(80).optional().default(''),
  shareExactLocation: z.boolean().optional().default(false),
}).refine((data) => Boolean(data.email || data.phone), {
  message: 'Either email or phone number is required',
  path: ['email'],
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or phone is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  language: z.enum(['en', 'hi', 'pa']).optional(),
  region: z.string().trim().max(80).optional(),
  villageOrDistrict: z.string().trim().max(80).optional(),
  shareExactLocation: z.boolean().optional(),
});

export const plotSchema = z.object({
  name: z.string().trim().min(1, 'Plot name is required').max(100),
  area: z.coerce.number().positive().min(0.05).max(10000),
  unit: z.enum(['acres', 'hectares']).default('acres'),
  region: z.string().trim().min(2, 'Region is required').max(80),
  soilType: z.enum(['alluvial', 'loamy', 'clay', 'sandy', 'black', 'red']),
  pH: z.coerce.number().min(3.5).max(9.5).nullable().optional(),
  N: z.coerce.number().min(0).max(1000).nullable().optional(),
  P: z.coerce.number().min(0).max(500).nullable().optional(),
  K: z.coerce.number().min(0).max(1000).nullable().optional(),
  water: z.enum(['rainfed', 'limited_irrigation', 'canal', 'tubewell', 'drip']).default('limited_irrigation'),
  season: z.enum(['Kharif', 'Rabi', 'Zaid']).default('Kharif'),
  notes: z.string().trim().max(500).optional().default(''),
});

export const cropRecommendSchema = z.object({
  plotId: z.string().optional().nullable(),
  region: z.string().trim().optional().default(''),
  season: z.enum(['Kharif', 'Rabi', 'Zaid']).default('Kharif'),
  plotSizeAcres: z.coerce.number().positive().max(10000).default(2),
  soilType: z.enum(['alluvial', 'loamy', 'clay', 'sandy', 'black', 'red']).optional(),
  pH: z.coerce.number().min(3.5).max(9.5).nullable().optional(),
  N: z.coerce.number().min(0).max(1000).nullable().optional(),
  P: z.coerce.number().min(0).max(500).nullable().optional(),
  K: z.coerce.number().min(0).max(1000).nullable().optional(),
  water: z.enum(['rainfed', 'limited_irrigation', 'canal', 'tubewell', 'drip']).default('limited_irrigation'),
  budget: z.coerce.number().positive().optional().nullable(),
  preferredCrops: z.array(z.string()).optional().default([]),
  riskTolerance: z.enum(['low', 'medium', 'high']).default('medium'),
});

export const optimizePlanSchema = z.object({
  plotId: z.string().optional().nullable(),
  season: z.enum(['Kharif', 'Rabi', 'Zaid']).default('Rabi'),
  constraintType: z.enum(['budget', 'land', 'multi_heuristic']).default('budget'),
  budget: z.coerce.number().positive().max(50000000).default(60000),
  landAcres: z.coerce.number().positive().max(10000).default(4),
  waterBudgetMm: z.coerce.number().positive().max(50000).nullable().optional(),
  parcelSizeAcres: z.coerce.number().positive().min(0.5).max(50).default(1),
  allowSplitPlots: z.boolean().optional().default(true),
  selectedSlugs: z.array(z.string()).optional().default([]),
});

export const savePlanSchema = z.object({
  plotId: z.string().optional().nullable(),
  title: z.string().trim().min(2).max(120),
  season: z.enum(['Kharif', 'Rabi', 'Zaid']),
  inputs: z.object({
    budget: z.coerce.number().min(0).default(0),
    landAcres: z.coerce.number().min(0).default(0),
    waterBudgetMm: z.coerce.number().nullable().optional(),
    constraintType: z.enum(['budget', 'land', 'multi_heuristic']).default('budget'),
  }),
  algorithm: z.enum(['recommendation', 'greedy', 'knapsack_dp', 'multi_heuristic']),
  selectedCrops: z.array(
    z.object({
      cropId: z.string().optional(),
      cropName: z.string(),
      allocatedAcres: z.coerce.number().positive(),
      estimatedCost: z.coerce.number().min(0),
      estimatedRevenue: z.coerce.number().min(0),
      estimatedProfit: z.coerce.number(),
      waterMm: z.coerce.number().min(0).optional().default(0),
    })
  ).min(1),
  estimates: z.object({
    totalCost: z.coerce.number().min(0),
    totalRevenue: z.coerce.number().min(0),
    totalProfit: z.coerce.number(),
    usedAcres: z.coerce.number().min(0),
    usedWaterMm: z.coerce.number().min(0).optional().default(0),
  }),
  comparison: z.object({
    greedyProfit: z.coerce.number().nullable().optional(),
    knapsackProfit: z.coerce.number().nullable().optional(),
  }).optional(),
  assumptions: z.array(z.string()).optional().default([]),
  notes: z.string().max(500).optional().default(''),
});

export const soilAdviceSchema = z.object({
  plotId: z.string().optional().nullable(),
  crop: z.string().trim().min(2, 'Crop name is required').max(80),
  soilType: z.enum(['alluvial', 'loamy', 'clay', 'sandy', 'black', 'red']).default('loamy'),
  pH: z.coerce.number().min(3.5).max(9.5),
  N: z.coerce.number().min(0).max(1000),
  P: z.coerce.number().min(0).max(500),
  K: z.coerce.number().min(0).max(1000),
  units: z.enum(['kg/ha', 'ppm']).default('kg/ha'),
  testDate: z.string().optional(),
  saveRecord: z.boolean().optional().default(true),
});

export const listingSchema = z.object({
  crop: z.string().trim().min(2).max(80),
  variety: z.string().trim().max(80).optional().default(''),
  quantity: z.coerce.number().positive().max(100000),
  unit: z.enum(['kg', 'quintal', 'ton', 'crate']).default('quintal'),
  price: z.coerce.number().positive().max(1000000),
  availabilityDate: z.string().min(4),
  qualityDescription: z.string().trim().max(600).optional().default(''),
  region: z.string().trim().min(2).max(80),
  status: z.enum(['active', 'paused', 'sold']).optional(),
});

export const orderSchema = z.object({
  listingId: z.string().min(10),
  quantity: z.coerce.number().positive(),
  offeredPricePerUnit: z.coerce.number().positive().optional(),
  message: z.string().trim().max(400).optional().default(''),
});

export const orderStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'completed', 'cancelled']),
  note: z.string().trim().max(200).optional().default(''),
});

export const equipmentSchema = z.object({
  category: z.enum(['tractor', 'harvester', 'rotavator', 'seed_drill', 'sprayer', 'irrigation_pump', 'laser_leveler', 'other']),
  title: z.string().trim().min(3).max(120),
  modelDescription: z.string().trim().max(600).optional().default(''),
  hourlyRate: z.coerce.number().min(50).max(100000),
  dailyRate: z.coerce.number().min(200).max(500000),
  location: z.string().trim().min(2).max(80),
  availabilityNote: z.string().trim().max(200).optional().default('Available all week'),
  terms: z.string().trim().max(400).optional().default('Operator optional; fuel billed separately.'),
  status: z.enum(['available', 'maintenance', 'inactive']).optional().default('available'),
});

export const rentalBookingSchema = z.object({
  equipmentId: z.string().min(10),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  rateType: z.enum(['daily', 'hourly']).default('daily'),
  estimatedUnits: z.coerce.number().int().min(1).max(365).optional(),
  purpose: z.string().trim().max(300).optional().default(''),
});

export const rentalStatusSchema = z.object({
  status: z.enum(['approved', 'rejected', 'completed', 'cancelled']),
  note: z.string().trim().max(200).optional().default(''),
});

export const reviewSchema = z.object({
  targetType: z.enum(['order', 'rental']),
  transactionRef: z.string().min(10),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(400).optional().default(''),
});
