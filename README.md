# Pembuat CV

Tauri 2 + Svelte 5 + Tailwind/daisyUI + pdfmake.

## Prasyarat
- Node.js 22+ dan Rust (https://rustup.rs)
- Dependensi sistem Tauri: https://tauri.app/start/prerequisites/

## Menjalankan
    npm install
    npm run tauri dev      # mode pengembangan
    npm run tauri build    # membuat installer
    npm test

## Struktur
- src/lib/cv.js       model data, Markdown, dan layout PDF
- src/lib/export.js   dialog simpan dan penulisan berkas
- src/lib/storage.js  simpan otomatis dan validasi impor
- src/App.svelte      formulir dan pratinjau

Data tersimpan otomatis di perangkat. Gunakan "Cadangkan JSON" untuk salinan cadangan.
