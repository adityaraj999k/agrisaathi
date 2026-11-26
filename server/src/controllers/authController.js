import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/schemas.js';

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email || null,
    phone: user.phone || null,
    role: user.role,
    language: user.language,
    region: user.region,
    villageOrDistrict: user.shareExactLocation ? user.villageOrDistrict : user.villageOrDistrict ? `${user.villageOrDistrict} (approx.)` : '',
    rawVillageOrDistrict: user.villageOrDistrict,
    shareExactLocation: user.shareExactLocation,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email ? data.email.toLowerCase() : undefined;
    const phone = data.phone || undefined;

    const existing = await User.findOne({
      $or: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
    });
    if (existing) {
      throw new AppError('An account with that email or phone already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email,
      phone,
      passwordHash,
      role: data.role,
      language: data.language,
      region: data.region,
      villageOrDistrict: data.villageOrDistrict,
      shareExactLocation: data.shareExactLocation,
    });

    const token = signToken(user);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { identifier, password } = loginSchema.parse(req.body);
    const normalized = identifier.trim().toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalized }, { phone: identifier.trim() }],
    }).select('+passwordHash');

    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials or inactive account.', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid credentials.', 401);
    }

    const token = signToken(user);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const updates = updateProfileSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}
