import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyCv, toMarkdown, toPdfDefinition } from '../src/lib/cv.js';
import { normalize } from '../src/lib/storage.js';

const sample = {
  ...emptyCv(),
  name: 'Budi Santoso',
  skills: 'C#, Node.js',
  experience: [{ role: 'Backend Developer', company: 'PT Contoh', period: '2023 - 2026', details: '- Membuat API\n\n• Menulis tes' }],
};

test('markdown berisi bagian terisi saja', () => {
  const out = toMarkdown(sample);
  assert.match(out, /^# Budi Santoso/);
  assert.match(out, /### Backend Developer - PT Contoh/);
  assert.match(out, /- Membuat API\n- Menulis tes/);
  assert.match(out, /C\\#, Node\.js/);
  assert.doesNotMatch(out, /Pendidikan/);
});

test('pdf tanpa tabel atau gambar raster', () => {
  const json = JSON.stringify(toPdfDefinition(sample));
  assert.doesNotMatch(json, /"(table|columns|image)"/);
});

test('impor menolak data asing dan merapikan tipe', () => {
  assert.throws(() => normalize(null));
  assert.throws(() => normalize({ a: 1 }));
  assert.deepEqual(normalize({ name: 'A', experience: 'x', phone: 5 }), { ...emptyCv(), name: 'A' });
});

test('judul bagian mengikuti bahasa CV', () => {
  const en = { ...sample, language: 'en' };
  assert.match(toMarkdown(en), /## Work Experience/);
  assert.match(JSON.stringify(toPdfDefinition(en)), /WORK EXPERIENCE/);
  assert.match(toMarkdown(sample), /## Pengalaman Kerja/);
});

test('data lama tanpa bahasa tetap berbahasa Indonesia', () => {
  assert.equal(normalize({ name: 'A' }).language, 'id');
  assert.equal(normalize({ name: 'A', language: 'en' }).language, 'en');
});

test('pdf tanpa ikon dan punya garis per section', () => {
  const def = JSON.stringify(toPdfDefinition({ ...sample, email: 'a@b.id', link: 'contoh.id' }));
  assert.doesNotMatch(def, /"svg"/);
  assert.match(def, /a@b\.id \| contoh\.id/);
  assert.equal(def.match(/"type":"line"/g).length, 2);
});
