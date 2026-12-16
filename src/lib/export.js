import { isTauri } from '@tauri-apps/api/core';
import { save, open } from '@tauri-apps/plugin-dialog';
import { writeFile, readTextFile } from '@tauri-apps/plugin-fs';
import { toMarkdown, toPdfDefinition } from './cv.js';

const fileName = (cv, ext) =>
  `CV ${cv.name}`.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() + `.${ext}`;

// Di Tauri memakai dialog simpan bawaan OS; di browser memakai unduhan biasa.
async function saveFile(name, ext, bytes) {
  if (isTauri()) {
    const path = await save({ defaultPath: name, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
    if (!path) return false;
    await writeFile(path, bytes);
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes]));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return true;
}

export async function exportPdf(cv) {
  // Dimuat saat dibutuhkan saja supaya aplikasi tetap ringan.
  const { default: pdfMake } = await import('pdfmake/build/pdfmake');
  const { default: vfs } = await import('pdfmake/build/vfs_fonts');
  pdfMake.addVirtualFileSystem(vfs);
  const buffer = await pdfMake.createPdf(toPdfDefinition(cv)).getBuffer();
  return saveFile(fileName(cv, 'pdf'), 'pdf', new Uint8Array(buffer));
}

export const exportMarkdown = (cv) =>
  saveFile(fileName(cv, 'md'), 'md', new TextEncoder().encode(toMarkdown(cv)));

export const exportJson = (cv) =>
  saveFile(fileName(cv, 'json'), 'json', new TextEncoder().encode(JSON.stringify(cv, null, 2)));

export async function pickJson() {
  const path = await open({ multiple: false, filters: [{ name: 'JSON', extensions: ['json'] }] });
  return path ? readTextFile(path) : null;
}
