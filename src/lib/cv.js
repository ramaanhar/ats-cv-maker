// Satu model data untuk pratinjau, PDF, dan Markdown.
export const LABELS = {
  id: { name: 'Nama Lengkap', summary: 'Ringkasan', experience: 'Pengalaman Kerja', education: 'Pendidikan', skills: 'Keahlian' },
  en: { name: 'Full Name', summary: 'Summary', experience: 'Work Experience', education: 'Education', skills: 'Skills' },
};

export const emptyCv = () => ({
  language: 'id',
  name: '', title: '', email: '', phone: '', location: '', link: '',
  summary: '', skills: '',
  experience: [],
  education: [],
});

export const newExperience = () => ({ role: '', company: '', period: '', details: '' });
export const newEducation = () => ({ degree: '', school: '', period: '', details: '' });

const clean = (v) => String(v ?? '').trim();
const lines = (v) => clean(v).split('\n').map((l) => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);

function entries(list, headingKeys) {
  return list
    .map((item) => ({
      heading: headingKeys.map((k) => clean(item[k])).filter(Boolean).join(' - '),
      period: clean(item.period),
      bullets: lines(item.details),
    }))
    .filter((e) => e.heading || e.period || e.bullets.length);
}

export function toModel(cv) {
  const language = Object.hasOwn(LABELS, cv.language) ? cv.language : 'id';
  const label = LABELS[language];
  const sections = [
    { title: label.summary, text: clean(cv.summary) },
    { title: label.experience, entries: entries(cv.experience, ['role', 'company']) },
    { title: label.education, entries: entries(cv.education, ['degree', 'school']) },
    { title: label.skills, text: clean(cv.skills) },
  ].filter((s) => s.text || s.entries?.length);

  return {
    language,
    placeholder: label.name,
    name: clean(cv.name),
    title: clean(cv.title),
    contact: [cv.email, cv.phone, cv.location, cv.link].map(clean).filter(Boolean).join(' | '),
    sections,
  };
}

// Escape karakter yang bisa mengubah format Markdown.
const md = (v) => v.replace(/([\\`*_[\]<>#|])/g, '\\$1');

export function toMarkdown(cv) {
  const m = toModel(cv);
  const out = [`# ${md(m.name || m.placeholder)}`];
  if (m.title) out.push(`**${md(m.title)}**`);
  if (m.contact) out.push(md(m.contact));
  for (const s of m.sections) {
    out.push(`## ${s.title}`);
    if (s.text) out.push(md(s.text));
    for (const e of s.entries ?? []) {
      if (e.heading) out.push(`### ${md(e.heading)}`);
      if (e.period) out.push(md(e.period));
      if (e.bullets.length) out.push(e.bullets.map((b) => `- ${md(b)}`).join('\n'));
    }
  }
  return out.join('\n\n') + '\n';
}

// Definisi dokumen pdfmake: satu kolom tanpa tabel, gambar, atau ikon.
export function toPdfDefinition(cv) {
  const m = toModel(cv);
  const content = [{ text: m.name || m.placeholder, style: 'name' }];
  if (m.title) content.push({ text: m.title, style: 'title' });
  if (m.contact) content.push({ text: m.contact });
  for (const s of m.sections) {
    content.push({
      unbreakable: true,
      stack: [
        { text: s.title.toUpperCase(), style: 'section' },
        // 495 = lebar A4 (595) dikurangi margin kiri dan kanan.
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 0.75 }], margin: [0, 0, 0, 5] },
      ],
    });
    if (s.text) content.push({ text: s.text });
    for (const e of s.entries ?? []) {
      if (e.heading) content.push({ text: e.heading, style: 'heading' });
      if (e.period) content.push({ text: e.period, style: 'period' });
      if (e.bullets.length) content.push({ ul: e.bullets });
    }
  }
  return {
    pageSize: 'A4',
    pageMargins: [50, 50, 50, 50],
    language: m.language,
    info: { title: `CV ${m.name}`.trim(), author: m.name },
    content,
    defaultStyle: { fontSize: 10.5, lineHeight: 1.25 },
    styles: {
      name: { fontSize: 20, bold: true },
      title: { fontSize: 12 },
      section: { fontSize: 12, bold: true, margin: [0, 14, 0, 2] },
      heading: { bold: true, margin: [0, 6, 0, 0] },
      period: { italics: true },
    },
  };
}
