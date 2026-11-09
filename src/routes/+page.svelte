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
    Input,
    NumberInput,
    Select,
    Slider,
    Stack,
    Switch,
    Text,
    Textarea
  } from '@ruckc/truss-ui';
  import type { IconName } from '@ruckc/truss-ui';
  import {
    buildPayload,
    isValidLatitude,
    isValidLongitude,
    type QrData,
    type QrType,
    type WifiSecurity
  } from '#lib/qr-payloads.ts';

  const types: { value: QrType; label: string; icon: IconName; description: string }[] = [
    { value: 'text', label: 'Text / URL', icon: 'link', description: 'Any text or web address' },
    { value: 'email', label: 'Email', icon: 'mail', description: 'Compose an email' },
    { value: 'phone', label: 'Phone', icon: 'phone', description: 'Call a number' },
    { value: 'sms', label: 'SMS', icon: 'chat', description: 'Send a text message' },
    { value: 'wifi', label: 'Wi‑Fi', icon: 'key', description: 'Join a wireless network' },
    { value: 'contact', label: 'Contact', icon: 'user', description: 'Save a contact (vCard)' },
    { value: 'location', label: 'Location', icon: 'map-pin', description: 'Open a map location' }
  ];

  const securityOptions: { value: WifiSecurity; label: string }[] = [
    { value: 'WPA', label: 'WPA / WPA2 / WPA3' },
    { value: 'WEP', label: 'WEP' },
    { value: 'nopass', label: 'None (open network)' }
  ];

  let type = $state<QrType>('text');
  const data = $state<QrData>({
    text: 'https://github.com/ruckc/qrcode',
    email: { to: '', subject: '', body: '' },
    phone: { number: '' },
    sms: { number: '', message: '' },
    wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
    contact: {
      firstName: '',
      lastName: '',
      organization: '',
      title: '',
      phone: '',
      email: '',
      website: '',
      address: ''
    },
    location: { latitude: null, longitude: null }
  });

  /** Pixels per module: whole numbers keep every module pixel-perfect. */
  let scale = $state(8);
  let margin = $state(2);
  let dark = $state('#111827');
  let light = $state('#ffffff');
  let dataUrl = $state('');
  let error = $state('');
  let locating = $state(false);
  let locateError = $state('');

  const payload = $derived(buildPayload(type, data));
  const hint: Record<QrType, string> = {
    text: 'Enter some text or a URL.',
    email: 'Enter an email address.',
    phone: 'Enter a phone number.',
    sms: 'Enter a phone number.',
    wifi: 'Enter the network name (SSID).',
    contact: 'Enter a name or organization.',
    location: 'Enter a valid latitude and longitude.'
  };

  /** Modules per side for the current content (0 when there is nothing to encode). */
  const modules = $derived.by(() => {
    if (!payload) return 0;
    try {
      return QRCode.create(payload).modules.size;
    } catch {
      return 0;
    }
  });
  /** Exact output width/height in pixels. */
  const pixels = $derived(modules ? (modules + margin * 2) * scale : 0);

  $effect(() => {
    const input = payload;
    const opts = { scale, margin, color: { dark, light } };
    if (!input) {
      dataUrl = '';
      error = '';
      return;
    }
    let stale = false;
    QRCode.toDataURL(input, opts)
      .then((url) => {
        if (stale) return;
        dataUrl = url;
        error = '';
      })
      .catch((e) => {
        if (stale) return;
        dataUrl = '';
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
    a.download = `qrcode-${type}.png`;
    a.click();
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      locateError = 'Location is not available in this browser.';
      return;
    }
    locating = true;
    locateError = '';
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        data.location.latitude = Number(coords.latitude.toFixed(6));
        data.location.longitude = Number(coords.longitude.toFixed(6));
        locating = false;
      },
      (e) => {
        locateError = e.message || 'Could not get your location.';
        locating = false;
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
</script>

<svelte:head>
  <title>QR Code Creator</title>
  <meta
    name="description"
    content="Create QR codes for text, URLs, email, phone, SMS, Wi-Fi, contacts and locations"
  />
</svelte:head>

<Container as="main" size="lg" class="wrap">
  <Stack gap={6}>
    <Heading level={1} size="2xl">QR Code Creator</Heading>

    <div class="layout">
      <div class="area-content">
        <Card>
          {#snippet header()}<Heading level={2} size="md">Content</Heading>{/snippet}
          <Stack gap={4}>
            <Select label="Type" options={types} bind:value={type} />

            {#if type === 'text'}
              <Textarea
                label="Text / URL"
                rows={4}
                autosize
                bind:value={data.text}
                placeholder="Enter any text or URL"
              />
            {:else if type === 'email'}
              <Input
                label="To"
                type="email"
                autocomplete="email"
                placeholder="name@example.com"
                bind:value={data.email.to}
              />
              <Input label="Subject" bind:value={data.email.subject} />
              <Textarea label="Body" rows={3} autosize bind:value={data.email.body} />
            {:else if type === 'phone'}
              <Input
                label="Phone number"
                type="tel"
                autocomplete="tel"
                placeholder="+1 555 123 4567"
                hint="Include the country code so it works anywhere."
                bind:value={data.phone.number}
              />
            {:else if type === 'sms'}
              <Input
                label="Phone number"
                type="tel"
                autocomplete="tel"
                placeholder="+1 555 123 4567"
                bind:value={data.sms.number}
              />
              <Textarea label="Message" rows={3} autosize bind:value={data.sms.message} />
            {:else if type === 'wifi'}
              <Input label="Network name (SSID)" bind:value={data.wifi.ssid} />
              <Select label="Security" options={securityOptions} bind:value={data.wifi.security} />
              {#if data.wifi.security !== 'nopass'}
                <Input
                  label="Password"
                  type="password"
                  autocomplete="off"
                  bind:value={data.wifi.password}
                />
              {/if}
              <Switch label="Hidden network" bind:checked={data.wifi.hidden} />
            {:else if type === 'contact'}
              <Grid min="12rem" gap={4}>
                <Input label="First name" autocomplete="given-name" bind:value={data.contact.firstName} />
                <Input label="Last name" autocomplete="family-name" bind:value={data.contact.lastName} />
                <Input
                  label="Organization"
                  autocomplete="organization"
                  bind:value={data.contact.organization}
                />
                <Input
                  label="Job title"
                  autocomplete="organization-title"
                  bind:value={data.contact.title}
                />
                <Input label="Phone" type="tel" autocomplete="tel" bind:value={data.contact.phone} />
                <Input label="Email" type="email" autocomplete="email" bind:value={data.contact.email} />
              </Grid>
              <Input
                label="Website"
                type="url"
                autocomplete="url"
                placeholder="https://"
                bind:value={data.contact.website}
              />
              <Textarea label="Address" rows={2} autosize bind:value={data.contact.address} />
            {:else if type === 'location'}
              <Grid min="12rem" gap={4}>
                <NumberInput
                  label="Latitude"
                  min={-90}
                  max={90}
                  step={0.000001}
                  error={data.location.latitude !== null && !isValidLatitude(data.location.latitude)
                    ? 'Must be between -90 and 90'
                    : undefined}
                  bind:value={data.location.latitude}
                />
                <NumberInput
                  label="Longitude"
                  min={-180}
                  max={180}
                  step={0.000001}
                  error={data.location.longitude !== null &&
                  !isValidLongitude(data.location.longitude)
                    ? 'Must be between -180 and 180'
                    : undefined}
                  bind:value={data.location.longitude}
                />
              </Grid>
              <div class="full-mobile">
                <Button variant="outlined" icon="locate" loading={locating} onclick={useMyLocation}>
                  Use my location
                </Button>
              </div>
              {#if locateError}
                <Callout intent="warning">{locateError}</Callout>
              {/if}
            {/if}
          </Stack>
        </Card>
      </div>

      <div class="area-preview">
        <Card>
          {#snippet header()}<Heading level={2} size="md">Preview</Heading>{/snippet}
          <Stack gap={4}>
            <div class="preview">
              {#if dataUrl}
                <img src={dataUrl} alt="Generated QR code" width={pixels} height={pixels} />
              {:else if !payload}
                <Text tone="muted">{hint[type]}</Text>
              {:else if !error}
                <Text tone="muted">Generating…</Text>
              {/if}
            </div>

            {#if error}
              <Callout intent="danger" title="Could not generate QR code">{error}</Callout>
            {/if}

            {#if payload && type !== 'text'}
              <details>
                <summary><Text as="span" size="sm" tone="muted">Encoded content</Text></summary>
                <pre class="payload">{payload}</pre>
              </details>
            {/if}
          </Stack>
          {#snippet actions()}
            <div class="full-mobile">
              <Button icon="download" onclick={download} disabled={!dataUrl}>Download PNG</Button>
            </div>
          {/snippet}
        </Card>
      </div>

      <div class="area-style">
        <Card>
          {#snippet header()}<Heading level={2} size="md">Style</Heading>{/snippet}
          <Stack gap={4}>
            <Stack gap={4}>
              <Slider
                label="Scale (pixels per module)"
                min={1}
                max={32}
                step={1}
                format={(n) => `${n}×`}
                numberInput
                bind:value={scale}
              />
              <Slider label="Margin" min={0} max={8} step={1} marks numberInput bind:value={margin} />
            </Stack>
            {#if pixels}
              <Text size="sm" tone="muted">
                {modules}×{modules} modules + {margin} margin → {pixels}×{pixels}px
              </Text>
            {/if}

            <Grid min="12rem" gap={4}>
              <ColorPicker label="Foreground" bind:value={dark} />
              <ColorPicker label="Background" bind:value={light} />
            </Grid>
          </Stack>
        </Card>
      </div>
    </div>
  </Stack>
</Container>

<style>
  /* Mobile first: one column in reading order (content, preview, style). */
  :global(.wrap) {
    padding-block: var(--tr-space-5) var(--tr-space-8);
  }

  .layout {
    display: grid;
    gap: var(--tr-space-4);
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'content' 'preview' 'style';
  }

  .area-content {
    grid-area: content;
  }
  .area-preview {
    grid-area: preview;
  }
  .area-style {
    grid-area: style;
  }

  /* Full-width touch targets on phones. */
  .full-mobile {
    display: flex;
    flex: 1;
  }
  .full-mobile > :global(*) {
    flex: 1;
  }

  /* Wider screens: form column beside a sticky preview. */
  @media (min-width: 52rem) {
    :global(.wrap) {
      padding-block: var(--tr-space-8);
    }

    .layout {
      grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem);
      grid-template-areas: 'content preview' 'style preview';
      align-items: start;
    }

    .area-preview {
      position: sticky;
      top: var(--tr-space-4);
    }

    .full-mobile {
      flex: 0 0 auto;
    }
  }

  .preview {
    display: grid;
    place-items: center;
    min-height: 8rem;
  }

  .preview img {
    max-width: 100%;
    height: auto;
    border: 1px solid var(--tr-outline-variant);
    border-radius: var(--tr-radius-md);
    /* Keep modules crisp when the preview is scaled down to fit. */
    image-rendering: pixelated;
  }

  summary {
    cursor: pointer;
  }

  .payload {
    margin: var(--tr-space-2) 0 0;
    padding: var(--tr-space-3);
    background: var(--tr-surface-container);
    border-radius: var(--tr-radius-sm);
    font-family: var(--tr-font-mono);
    font-size: 0.8125rem;
    white-space: pre-wrap;
    word-break: break-all;
  }
</style>
