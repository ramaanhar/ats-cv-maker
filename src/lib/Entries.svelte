<script>
  let { title, items = $bindable(), make, fields } = $props();

  function move(i, step) {
    const j = i + step;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
  }
</script>

<details class="collapse collapse-arrow bg-base-100 border border-base-300" open>
  <summary class="collapse-title font-semibold">{title}</summary>
  <div class="collapse-content space-y-3">
    {#each items as item, i (item)}
      <div class="rounded-box border border-base-300 p-3 space-y-2">
        {#each fields as [key, label]}
          <label class="block text-sm">{label}
            <input class="input input-sm w-full" bind:value={item[key]} />
          </label>
        {/each}
        <label class="block text-sm">Uraian (satu poin per baris)
          <textarea class="textarea w-full" rows="3" bind:value={item.details}></textarea>
        </label>
        <div class="flex gap-2">
          <button class="btn btn-xs" onclick={() => move(i, -1)} disabled={i === 0}>Naik</button>
          <button class="btn btn-xs" onclick={() => move(i, 1)} disabled={i === items.length - 1}>Turun</button>
          <button class="btn btn-xs btn-error btn-outline ml-auto" onclick={() => items.splice(i, 1)}>Hapus</button>
        </div>
      </div>
    {/each}
    <button class="btn btn-sm btn-outline" onclick={() => items.push(make())}>+ Tambah</button>
  </div>
</details>
