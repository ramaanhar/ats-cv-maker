import { emptyCv, newExperience, newEducation } from './cv.js';

const KEY = 'cv-builder:data';
const text = (v) => (typeof v === 'string' ? v : '');
const shape = (template, src) =>
  Object.fromEntries(Object.keys(template).map((k) => [k, text(src?.[k])]));

// Menerima JSON apa pun dan mengembalikan bentuk data yang aman.
export function normalize(data) {
  if (!data || typeof data !== 'object' || !('name' in data)) throw new Error('Bukan berkas data CV');
  const list = (v, make) => (Array.isArray(v) ? v.map((i) => shape(make(), i)) : []);
  return {
    ...shape(emptyCv(), data),
    language: data.language === 'en' ? 'en' : 'id',
    experience: list(data.experience, newExperience),
    education: list(data.education, newEducation),
  };
}

export function load() {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return emptyCv();
  }
}

export function store(cv) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cv));
  } catch {
    // Penyimpanan penuh atau tidak tersedia: aplikasi tetap bisa dipakai.
  }
}
