/**
 * Builds the string encoded in a QR code for each supported content type,
 * using the formats common scanner apps (iOS Camera, Android, Google Lens) recognise.
 */

export type QrType = 'text' | 'email' | 'phone' | 'sms' | 'wifi' | 'contact' | 'location';

export interface EmailData {
  to: string;
  subject: string;
  body: string;
}

export interface PhoneData {
  number: string;
}

export interface SmsData {
  number: string;
  message: string;
}

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass';

export interface WifiData {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}

export interface ContactData {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
}

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
}

export interface QrData {
  text: string;
  email: EmailData;
  phone: PhoneData;
  sms: SmsData;
  wifi: WifiData;
  contact: ContactData;
  location: LocationData;
}

/** Keeps a leading `+` and digits; drops spaces, dashes, dots and brackets. */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/[^\d]/g, '');
  return trimmed.startsWith('+') && digits ? `+${digits}` : digits;
}

/** `mailto:` URI (RFC 6068). */
export function emailPayload({ to, subject, body }: EmailData): string {
  const address = to.trim();
  if (!address) return '';
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${address}${params.length ? `?${params.join('&')}` : ''}`;
}

/** `tel:` URI (RFC 3966). */
export function phonePayload({ number }: PhoneData): string {
  const n = normalizePhone(number);
  return n ? `tel:${n}` : '';
}

/** `SMSTO:number:message`, the form most widely supported by scanners. */
export function smsPayload({ number, message }: SmsData): string {
  const n = normalizePhone(number);
  if (!n) return '';
  return message ? `SMSTO:${n}:${message}` : `SMSTO:${n}`;
}

/** Escapes `\ ; , : "` as the Wi-Fi QR format (ZXing `WIFI:`) requires. */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

/** `WIFI:T:<auth>;S:<ssid>;P:<password>;H:true;;` */
export function wifiPayload({ ssid, password, security, hidden }: WifiData): string {
  if (!ssid) return '';
  let out = `WIFI:T:${security};S:${escapeWifi(ssid)};`;
  if (security !== 'nopass' && password) out += `P:${escapeWifi(password)};`;
  if (hidden) out += 'H:true;';
  return `${out};`;
}

/** Escapes text values for vCard 3.0 (RFC 2426). */
function escapeVcard(value: string): string {
  return value
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
}

/** vCard 3.0, which every major phone imports. */
export function contactPayload(c: ContactData): string {
  const first = escapeVcard(c.firstName);
  const last = escapeVcard(c.lastName);
  const org = escapeVcard(c.organization);
  const fullName = [first, last].filter(Boolean).join(' ') || org;
  if (!fullName) return '';

  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${last};${first};;;`, `FN:${fullName}`];
  if (org) lines.push(`ORG:${org}`);
  if (c.title.trim()) lines.push(`TITLE:${escapeVcard(c.title)}`);
  const phone = normalizePhone(c.phone);
  if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
  if (c.email.trim()) lines.push(`EMAIL:${escapeVcard(c.email)}`);
  if (c.website.trim()) lines.push(`URL:${escapeVcard(c.website)}`);
  // A single free-form address goes in the street component of ADR.
  if (c.address.trim()) lines.push(`ADR:;;${escapeVcard(c.address)};;;;`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export function isValidLatitude(v: number | null): v is number {
  return v !== null && Number.isFinite(v) && v >= -90 && v <= 90;
}

export function isValidLongitude(v: number | null): v is number {
  return v !== null && Number.isFinite(v) && v >= -180 && v <= 180;
}

/** `geo:` URI (RFC 5870). */
export function locationPayload({ latitude, longitude }: LocationData): string {
  if (!isValidLatitude(latitude) || !isValidLongitude(longitude)) return '';
  return `geo:${latitude},${longitude}`;
}

/** The string to encode for the selected type; empty when required fields are missing. */
export function buildPayload(type: QrType, data: QrData): string {
  switch (type) {
    case 'text':
      return data.text;
    case 'email':
      return emailPayload(data.email);
    case 'phone':
      return phonePayload(data.phone);
    case 'sms':
      return smsPayload(data.sms);
    case 'wifi':
      return wifiPayload(data.wifi);
    case 'contact':
      return contactPayload(data.contact);
    case 'location':
      return locationPayload(data.location);
  }
}
