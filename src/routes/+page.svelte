<script lang="ts">
  import QRCode from 'qrcode';
  import {
    Button,
    Callout,
    Card,
    ColorPicker,
    Container,
    Grid,
    Heading,
    Slider,
    Stack,
    Text,
    Textarea
  } from '@ruckc/truss-ui';

  let text = $state('https://github.com/ruckc/qrcode');
  let size = $state(280);
  let margin = $state(2);
  let dark = $state('#111827');
  let light = $state('#ffffff');
  let dataUrl = $state('');
  let error = $state('');

  $effect(() => {
    const opts = { width: size, margin, color: { dark, light } };
    const input = text || ' ';
    let stale = false;
    QRCode.toDataURL(input, opts)
      .then((url) => {
        if (stale) return;
        dataUrl = url;
        error = '';
      })
      .catch((e) => {
        if (stale) return;
        error = e instanceof Error ? e.message : 'Could not generate QR code';
      });
    return () => {
      stale = true;
    };
  });

  function download() {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'qrcode.png';
    a.click();
  }
</script>

<svelte:head>
  <title>QR Code Creator</title>
  <meta name="description" content="Simple SvelteKit QR code creator" />
</svelte:head>

<Container as="main" size="lg" class="wrap">
  <Stack gap={6}>
    <Heading level={1} size="2xl">QR Code Creator</Heading>

    <Grid min="20rem" gap={4}>
      <Card>
        {#snippet header()}<Heading level={2} size="md">Settings</Heading>{/snippet}
        <Stack gap={4}>
          <Textarea
            label="Text / URL"
            rows={4}
            autosize
            bind:value={text}
            placeholder="Enter any text or URL"
          />

          <Grid min="12rem" gap={4}>
            <Slider
              label="Size"
              min={128}
              max={512}
              step={8}
              format={(n) => `${n}px`}
              numberInput
              bind:value={size}
            />
            <Slider label="Margin" min={0} max={8} step={1} marks numberInput bind:value={margin} />
          </Grid>

          <Grid min="12rem" gap={4}>
            <ColorPicker label="Foreground" bind:value={dark} />
            <ColorPicker label="Background" bind:value={light} />
          </Grid>

          {#if error}
            <Callout intent="danger" title="Could not generate QR code">{error}</Callout>
          {/if}
        </Stack>
        {#snippet actions()}
          <Button icon="download" onclick={download} disabled={!dataUrl}>Download PNG</Button>
        {/snippet}
      </Card>

      <Card>
        {#snippet header()}<Heading level={2} size="md">Preview</Heading>{/snippet}
        <div class="preview">
          {#if dataUrl}
            <img src={dataUrl} alt="Generated QR code" width={size} height={size} />
          {:else}
            <Text tone="muted">Generating…</Text>
          {/if}
        </div>
      </Card>
    </Grid>
  </Stack>
</Container>

<style>
  :global(.wrap) {
    padding-block: var(--tr-space-8);
  }

  .preview {
    display: grid;
    place-items: center;
  }

  .preview img {
    max-width: 100%;
    height: auto;
    border: 1px solid var(--tr-outline-variant);
    border-radius: var(--tr-radius-md);
  }
</style>
