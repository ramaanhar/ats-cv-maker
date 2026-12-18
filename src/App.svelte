<script>
  import { isTauri } from '@tauri-apps/api/core';
  import Entries from './lib/Entries.svelte';
  import { toModel, newExperience, newEducation } from './lib/cv.js';
  import { confirm as tauriConfirm } from '@tauri-apps/plugin-dialog';
  import { load, store, normalize } from './lib/storage.js';
  import { exportPdf, exportMarkdown, exportJson, pickJson } from './lib/export.js';

  let cv = $state(load());
  let message = $state('');
  // Bawaan: layar lebar menampilkan pratinjau, layar HP menampilkan formulir saja.
  let showPreview = $state(window.matchMedia('(min-width: 768px)').matches);
  let fileInput;
  const preview = $derived(toModel(cv));

  $effect(() => store($state.snapshot(cv)));

  const personal = [
    ['name', 'Nama lengkap'], ['title', 'Posisi yang dilamar'], ['email', 'Email'],
    ['phone', 'Telepon'], ['location', 'Domisili'], ['link', 'LinkedIn / portofolio'],
  ];

  async function run(action) {
    message = '';
    try {
      if (await action($state.snapshot(cv))) message = 'Berkas disimpan.';
    } catch (e) {
      message = `Gagal: ${e.message ?? e}`;
    }
  }

  async function apply(raw) {
    const data = normalize(JSON.parse(raw));
    const question = 'Ganti data di formulir dengan isi berkas ini?';
    if (await (isTauri() ? tauriConfirm(question) : window.confirm(question))) cv = data;
  }

  async function importJson() {
    message = '';
    try {
      if (!isTauri()) return fileInput.click();
      const raw = await pickJson();
      if (raw) await apply(raw);
    } catch (e) {
      message = `Gagal: ${e.message ?? e}`;
    }
  }

  async function onFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    try { await apply(await file.text()); } catch (e) { message = `Gagal: ${e.message}`; }
    event.target.value = '';
  }
</script>

<div class="h-screen flex flex-col bg-base-200">
  <header class="flex flex-wrap items-center gap-2 p-3 bg-base-100 border-b border-base-300">
    <h1 class="font-bold mr-auto">Pembuat CV</h1>
    <span class="text-sm" role="status">{message}</span>
    <label class="flex items-center gap-1 text-sm">Bahasa CV
      <select class="select select-sm w-40" bind:value={cv.language}>
        <option value="id">Indonesia</option>
        <option value="en">English</option>
      </select>
    </label>
    <label class="flex items-center gap-2 text-sm cursor-pointer">Pratinjau PDF
      <input type="checkbox" class="toggle toggle-sm toggle-primary" bind:checked={showPreview} />
    </label>
    <button class="btn btn-sm" onclick={importJson}>Impor JSON</button>
    <button class="btn btn-sm" onclick={() => run(exportJson)}>Cadangkan JSON</button>
    <button class="btn btn-sm" onclick={() => run(exportMarkdown)}>Ekspor .md</button>
    <button class="btn btn-sm btn-primary" onclick={() => run(exportPdf)}>Ekspor PDF</button>
    <input type="file" accept=".json" class="hidden" bind:this={fileInput} onchange={onFile} />
  </header>

  <main class="flex-1 min-h-0 grid grid-cols-1 {showPreview ? 'md:grid-cols-2' : ''} gap-3 p-3">
    <div class="overflow-y-auto space-y-3 {showPreview ? 'hidden md:block' : ''}">
      <details class="collapse collapse-arrow bg-info/10 border border-info/30" open>
        <summary class="collapse-title font-semibold">Petunjuk penggunaan</summary>
        <div class="collapse-content text-sm">
          <ol class="list-decimal pl-5 space-y-1">
            <li>Pilih <b>Bahasa CV</b> di bagian atas. Ini hanya mengubah judul bagian, bukan isi yang Anda ketik.</li>
            <li>Isi <b>Data Diri</b>, lalu tambahkan <b>Pengalaman Kerja</b> dan <b>Pendidikan</b> dengan tombol <b>+ Tambah</b>. Urutan bisa diubah dengan Naik/Turun.</li>
            <li>Pada kolom <b>Uraian</b>, tulis satu poin per baris. Bagian yang kosong tidak akan ditampilkan.</li>
            <li>Nyalakan <b>Pratinjau PDF</b> untuk melihat hasilnya.</li>
            <li>Unduh lewat <b>Ekspor PDF</b> (untuk dikirim ke perusahaan) atau <b>Ekspor .md</b>.</li>
            <li>Data tersimpan otomatis di perangkat ini. Gunakan <b>Cadangkan JSON</b> sebagai salinan, dan <b>Impor JSON</b> untuk memuatnya kembali.</li>
          </ol>
        </div>
      </details>

      <details class="collapse collapse-arrow bg-base-100 border border-base-300" open>
        <summary class="collapse-title font-semibold">Data Diri</summary>
        <div class="collapse-content space-y-2">
          {#each personal as [key, label]}
            <label class="block text-sm">{label}
              <input class="input input-sm w-full" bind:value={cv[key]} />
            </label>
          {/each}
          <label class="block text-sm">Ringkasan
            <textarea class="textarea w-full" rows="4" bind:value={cv.summary}></textarea>
          </label>
        </div>
      </details>

      <Entries title="Pengalaman Kerja" bind:items={cv.experience} make={newExperience}
        fields={[['role', 'Jabatan'], ['company', 'Perusahaan'], ['period', 'Periode']]} />
      <Entries title="Pendidikan" bind:items={cv.education} make={newEducation}
        fields={[['degree', 'Jurusan / gelar'], ['school', 'Institusi'], ['period', 'Periode']]} />

      <details class="collapse collapse-arrow bg-base-100 border border-base-300" open>
        <summary class="collapse-title font-semibold">Keahlian</summary>
        <div class="collapse-content">
          <textarea class="textarea w-full" rows="3" aria-label="Keahlian"
            placeholder="Node.js, PostgreSQL, Git" bind:value={cv.skills}></textarea>
        </div>
      </details>
    </div>

    <article lang={preview.language} class="{showPreview ? '' : 'hidden'} overflow-y-auto bg-white text-black p-8 shadow text-sm">
      <h2 class="text-2xl font-bold">{preview.name || preview.placeholder}</h2>
      <p>{preview.title}</p>
      <p>{preview.contact}</p>
      {#each preview.sections as s}
        <h3 class="text-lg font-bold uppercase mt-4 mb-2 border-b border-black">{s.title}</h3>
        {#if s.text}<p class="whitespace-pre-line">{s.text}</p>{/if}
        {#each s.entries ?? [] as e}
          <p class="font-semibold mt-2">{e.heading}</p>
          <p class="italic">{e.period}</p>
          <ul class="list-disc pl-5">
            {#each e.bullets as b}<li>{b}</li>{/each}
          </ul>
        {/each}
      {/each}
    </article>
  </main>
</div>
