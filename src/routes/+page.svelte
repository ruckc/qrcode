<script lang="ts">
  import { onMount } from 'svelte';
  import QRCode from 'qrcode';

  let text = 'https://github.com/ruckc/qrcode';
  let size = 280;
  let margin = 2;
  let dark = '#111827';
  let light = '#ffffff';
  let dataUrl = '';
  let error = '';

  async function generate() {
    error = '';
    try {
      dataUrl = await QRCode.toDataURL(text || ' ', {
        width: size,
        margin,
        color: {
          dark,
          light
        }
      });
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not generate QR code';
    }
  }

  function download() {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'qrcode.png';
    a.click();
  }

  onMount(generate);

  $: text, generate();
  $: size, generate();
  $: margin, generate();
  $: dark, generate();
  $: light, generate();
</script>

<svelte:head>
  <title>QR Code Creator</title>
  <meta name="description" content="Simple SvelteKit QR code creator" />
</svelte:head>

<main class="wrap">
  <section class="card controls">
    <h1>QR Code Creator</h1>

    <label>
      Text / URL
      <textarea rows="4" bind:value={text} placeholder="Enter any text or URL"></textarea>
    </label>

    <div class="row">
      <label>
        Size ({size}px)
        <input type="range" min="128" max="512" step="8" bind:value={size} />
      </label>

      <label>
        Margin ({margin})
        <input type="range" min="0" max="8" step="1" bind:value={margin} />
      </label>
    </div>

    <div class="row colors">
      <label>
        Foreground
        <input type="color" bind:value={dark} />
      </label>
      <label>
        Background
        <input type="color" bind:value={light} />
      </label>
    </div>

    <button on:click={download} disabled={!dataUrl}>Download PNG</button>
    {#if error}<p class="err">{error}</p>{/if}
  </section>

  <section class="card preview">
    <h2>Preview</h2>
    {#if dataUrl}
      <img src={dataUrl} alt="Generated QR code" width={size} height={size} />
    {:else}
      <p>Generating…</p>
    {/if}
  </section>
</main>

<style>
  .wrap {
    max-width: 1000px;
    margin: 2rem auto;
    padding: 0 1rem;
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    gap: 1rem;
  }

  .card {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1rem;
  }

  h1 {
    margin: 0 0 1rem;
    font-size: 1.4rem;
  }

  h2 {
    margin-top: 0;
    font-size: 1.1rem;
  }

  label {
    display: block;
    font-size: 0.9rem;
    font-weight: 600;
    color: #334155;
    margin-bottom: 0.75rem;
  }

  textarea,
  input[type='range'] {
    width: 100%;
    margin-top: 0.4rem;
  }

  textarea {
    resize: vertical;
    min-height: 84px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 0.65rem;
    font: inherit;
  }

  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .colors input {
    width: 100%;
    height: 40px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 0.2rem;
    background: white;
  }

  button {
    margin-top: 0.4rem;
    width: 100%;
    border: none;
    border-radius: 8px;
    padding: 0.75rem;
    background: #2563eb;
    color: white;
    font-weight: 700;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .preview {
    text-align: center;
  }

  .preview img {
    max-width: 100%;
    height: auto;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.75rem;
    background: white;
  }

  .err {
    margin-top: 0.6rem;
    color: #dc2626;
  }

  @media (max-width: 860px) {
    .wrap {
      grid-template-columns: 1fr;
    }
  }
</style>
