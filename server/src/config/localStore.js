import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_DB_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'agrisaathi-local-db')
  : path.resolve(__dirname, '../../.local-db');

const memoryCollections = new Map();
let localMode = false;

export function setLocalStoreMode(enabled) {
  localMode = enabled;
}

export function isLocalStoreMode() {
  return localMode;
}

export function clearLocalStore() {
  memoryCollections.clear();
}

function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function shouldPersistToDisk() {
  return process.env.NODE_ENV !== 'test';
}

function loadCollection(name) {
  if (memoryCollections.has(name)) {
    return memoryCollections.get(name);
  }
  if (shouldPersistToDisk()) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
    const filePath = path.join(LOCAL_DB_DIR, `${name}.json`);
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        memoryCollections.set(name, parsed);
        return parsed;
      } catch {
        // Ignore corrupt file and start fresh
      }
    }
  }
  const arr = [];
  memoryCollections.set(name, arr);
  return arr;
}

function saveCollection(name, docs) {
  memoryCollections.set(name, docs);
  if (shouldPersistToDisk()) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_DB_DIR, `${name}.json`), JSON.stringify(docs, null, 2));
  }
}

function normalizeVal(val) {
  if (val === null || val === undefined) return val;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'object' && val._id) return String(val._id);
  return String(val);
}

function getNested(obj, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function matchesCondition(docVal, cond) {
  if (cond instanceof RegExp) {
    return cond.test(String(docVal ?? ''));
  }
  if (cond && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date)) {
    if ('$in' in cond) {
      const arr = cond.$in.map((v) => String(v));
      if (Array.isArray(docVal)) return docVal.some((d) => arr.includes(String(d)));
      return arr.includes(String(docVal));
    }
    if ('$ne' in cond) {
      return String(docVal) !== String(cond.$ne);
    }
    if ('$lte' in cond || '$gte' in cond || '$lt' in cond || '$gt' in cond) {
      const dv = docVal instanceof Date || (typeof docVal === 'string' && !Number.isNaN(Date.parse(docVal)) && docVal.includes('-'))
        ? new Date(docVal).getTime()
        : Number(docVal);
      if ('$lte' in cond) {
        const cv = cond.$lte instanceof Date ? cond.$lte.getTime() : Number(cond.$lte);
        if (!(dv <= cv)) return false;
      }
      if ('$gte' in cond) {
        const cv = cond.$gte instanceof Date ? cond.$gte.getTime() : Number(cond.$gte);
        if (!(dv >= cv)) return false;
      }
      if ('$lt' in cond) {
        const cv = cond.$lt instanceof Date ? cond.$lt.getTime() : Number(cond.$lt);
        if (!(dv < cv)) return false;
      }
      if ('$gt' in cond) {
        const cv = cond.$gt instanceof Date ? cond.$gt.getTime() : Number(cond.$gt);
        if (!(dv > cv)) return false;
      }
      return true;
    }
  }
  if (Array.isArray(docVal)) {
    return docVal.some((v) => String(v) === String(cond));
  }
  return normalizeVal(docVal) === normalizeVal(cond);
}

function matchesFilter(doc, filter = {}) {
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$or') {
      if (!cond.some((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (key === '$and') {
      if (!cond.every((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    const docVal = getNested(doc, key);
    if (!matchesCondition(docVal, cond)) return false;
  }
  return true;
}

const registry = new Map();

function applyDefaults(schema, raw) {
  const doc = { ...raw };
  if (!doc._id) doc._id = generateObjectId();
  const now = new Date().toISOString();
  if (!doc.createdAt) doc.createdAt = now;
  doc.updatedAt = now;

  if (schema?.paths) {
    for (const [pathName, schemaType] of Object.entries(schema.paths)) {
      if (pathName.includes('.') || pathName === '_id' || pathName === '__v') continue;
      if (doc[pathName] === undefined && schemaType.defaultValue !== undefined) {
        doc[pathName] =
          typeof schemaType.defaultValue === 'function' ? schemaType.defaultValue() : structuredClone(schemaType.defaultValue);
      }
    }
  }
  return doc;
}

function wrapDoc(collectionName, schema, rawObj, { includeSelected = false } = {}) {
  const hiddenFields = new Set();
  if (!includeSelected && schema?.paths) {
    for (const [p, st] of Object.entries(schema.paths)) {
      if (st.options?.select === false) hiddenFields.add(p);
    }
  }

  const clone = structuredClone(rawObj);
  for (const f of hiddenFields) delete clone[f];

  Object.defineProperties(clone, {
    save: {
      enumerable: false,
      value: async function () {
        const docs = loadCollection(collectionName);
        const idx = docs.findIndex((d) => String(d._id) === String(this._id));
        const existing = idx >= 0 ? docs[idx] : {};
        const merged = { ...existing, ...this, updatedAt: new Date().toISOString() };
        if (idx >= 0) docs[idx] = merged;
        else docs.push(merged);
        saveCollection(collectionName, docs);
        return this;
      },
    },
    deleteOne: {
      enumerable: false,
      value: async function () {
        const docs = loadCollection(collectionName);
        const filtered = docs.filter((d) => String(d._id) !== String(this._id));
        saveCollection(collectionName, filtered);
        return { deletedCount: docs.length - filtered.length };
      },
    },
    populate: {
      enumerable: false,
      value: async function (specOrArray, selectFields) {
        const specs = Array.isArray(specOrArray) ? specOrArray : [{ path: specOrArray, select: selectFields }];
        await applyPopulates([this], schema, specs);
        return this;
      },
    },
  });

  return clone;
}

async function applyPopulates(docs, schema, specs) {
  for (const spec of specs) {
    const field = typeof spec === 'string' ? spec : spec.path;
    const select = typeof spec === 'string' ? null : spec.select;
    const refName = schema?.paths?.[field]?.options?.ref;
    if (!refName) continue;
    const targetEntry = registry.get(refName);
    if (!targetEntry) continue;

    const targetDocs = loadCollection(targetEntry.collectionName);
    const selectKeys = select ? select.split(/\s+/).filter(Boolean) : null;

    for (const doc of docs) {
      const refId = doc[field];
      if (!refId) continue;
      const found = targetDocs.find((t) => String(t._id) === String(refId));
      if (found) {
        const copy = { _id: found._id };
        if (selectKeys) {
          for (const k of selectKeys) {
            if (k in found) copy[k] = found[k];
          }
        } else {
          Object.assign(copy, found);
          delete copy.passwordHash;
        }
        doc[field] = copy;
      }
    }
  }
}

class LocalQuery {
  constructor(collectionName, schema, filter, { single = false } = {}) {
    this.collectionName = collectionName;
    this.schema = schema;
    this.filter = filter;
    this.single = single;
    this.populates = [];
    this.sortObj = null;
    this.limitNum = null;
    this.selectStr = '';
  }

  populate(pathOrSpecs, select) {
    if (Array.isArray(pathOrSpecs)) {
      this.populates.push(...pathOrSpecs);
    } else {
      this.populates.push({ path: pathOrSpecs, select });
    }
    return this;
  }

  sort(sortObj) {
    this.sortObj = sortObj;
    return this;
  }

  limit(n) {
    this.limitNum = n;
    return this;
  }

  select(str) {
    this.selectStr = str || '';
    return this;
  }

  lean() {
    return this;
  }

  async exec() {
    const docs = loadCollection(this.collectionName);
    let matched = docs.filter((d) => matchesFilter(d, this.filter));

    if (this.sortObj) {
      const entries = Object.entries(this.sortObj);
      matched.sort((a, b) => {
        for (const [field, dir] of entries) {
          const av = getNested(a, field);
          const bv = getNested(b, field);
          if (av === bv) continue;
          const cmp = av > bv ? 1 : -1;
          return dir < 0 ? -cmp : cmp;
        }
        return 0;
      });
    }

    if (this.limitNum !== null) {
      matched = matched.slice(0, this.limitNum);
    }

    const includeSelected = this.selectStr.includes('+passwordHash');
    const wrapped = matched.map((d) => wrapDoc(this.collectionName, this.schema, d, { includeSelected }));

    if (this.selectStr.includes('-passwordHash')) {
      wrapped.forEach((d) => delete d.passwordHash);
    }

    if (this.populates.length > 0) {
      await applyPopulates(wrapped, this.schema, this.populates);
    }

    return this.single ? wrapped[0] || null : wrapped;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

export function createHybridModel(modelName, schema) {
  const collectionName = `${modelName.toLowerCase()}s`;
  const mongooseModel = mongoose.models[modelName] || mongoose.model(modelName, schema);
  registry.set(modelName, { collectionName, schema });

  const localApi = {
    find: (filter = {}) => new LocalQuery(collectionName, schema, filter, { single: false }),
    findOne: (filter = {}) => new LocalQuery(collectionName, schema, filter, { single: true }),
    findById: (id) => new LocalQuery(collectionName, schema, { _id: id }, { single: true }),
    countDocuments: async (filter = {}) => loadCollection(collectionName).filter((d) => matchesFilter(d, filter)).length,
    insertMany: async (arr) => {
      const docs = loadCollection(collectionName);
      const created = arr.map((item) => applyDefaults(schema, item));
      docs.push(...created);
      saveCollection(collectionName, docs);
      return created.map((d) => wrapDoc(collectionName, schema, d));
    },
    create: async (input) => {
      const docs = loadCollection(collectionName);
      const isArr = Array.isArray(input);
      const items = (isArr ? input : [input]).map((item) => applyDefaults(schema, item));
      docs.push(...items);
      saveCollection(collectionName, docs);
      const wrapped = items.map((d) => wrapDoc(collectionName, schema, d));
      return isArr ? wrapped : wrapped[0];
    },
    findByIdAndUpdate: async (id, updates) => {
      const docs = loadCollection(collectionName);
      const idx = docs.findIndex((d) => String(d._id) === String(id));
      if (idx < 0) return null;
      docs[idx] = { ...docs[idx], ...updates, updatedAt: new Date().toISOString() };
      saveCollection(collectionName, docs);
      return wrapDoc(collectionName, schema, docs[idx]);
    },
  };

  return new Proxy(mongooseModel, {
    get(target, prop) {
      if (localMode && prop in localApi) {
        return localApi[prop];
      }
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    },
  });
}
