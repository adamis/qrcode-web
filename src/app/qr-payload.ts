export type QrKind = 'whatsapp' | 'site' | 'instagram' | 'facebook' | 'tiktok' | 'email';

export interface QrKindOption {
  id: QrKind;
  label: string;
  fieldLabel: string;
  placeholder: string;
  actionLabel: string;
}

export const QR_KINDS: QrKindOption[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    fieldLabel: 'Número de telefone',
    placeholder: '+55 34 9 8816-0585',
    actionLabel: 'Abrir WhatsApp'
  },
  {
    id: 'site',
    label: 'Site',
    fieldLabel: 'Endereço do site',
    placeholder: 'https://adamis.dev.br',
    actionLabel: 'Abrir site'
  },
  {
    id: 'instagram',
    label: 'Instagram',
    fieldLabel: 'Usuário ou link do Instagram',
    placeholder: '@usuario',
    actionLabel: 'Abrir Instagram'
  },
  {
    id: 'facebook',
    label: 'Facebook',
    fieldLabel: 'Usuário ou link do Facebook',
    placeholder: 'usuario ou https://facebook.com/usuario',
    actionLabel: 'Abrir Facebook'
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    fieldLabel: 'Usuário ou link do TikTok',
    placeholder: '@usuario',
    actionLabel: 'Abrir TikTok'
  },
  {
    id: 'email',
    label: 'E-mail',
    fieldLabel: 'Endereço de e-mail',
    placeholder: 'nome@email.com',
    actionLabel: 'Abrir e-mail'
  }
];

export function kindOption(kind: QrKind): QrKindOption {
  return QR_KINDS.find((item) => item.id === kind) ?? QR_KINDS[0];
}

export function buildQrPayload(kind: QrKind, raw: string): string {
  const value = (raw ?? '').trim();
  if (!value) {
    throw new Error('Preencha o campo para gerar o QR Code.');
  }

  switch (kind) {
    case 'whatsapp':
      return 'https://wa.me/' + toWhatsAppDigits(value);
    case 'site':
      return toWebsiteUrl(value);
    case 'instagram':
      return toSocialUrl(value, 'instagram.com', 'instagram.com');
    case 'facebook':
      return toSocialUrl(value, 'facebook.com', 'facebook.com');
    case 'tiktok':
      return toTikTokUrl(value);
    case 'email':
      return toEmailUrl(value);
    default:
      throw new Error('Tipo de QR Code inválido.');
  }
}

export function toWhatsAppDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (!digits) {
    throw new Error('O telefone precisa ter números.');
  }
  if (digits.startsWith('00')) {
    digits = digits.substring(2);
  }
  if (digits.startsWith('0') && digits.length > 11) {
    digits = digits.replace(/^0+/, '');
  }
  if (!digits.startsWith('55') && (digits.length === 10 || digits.length === 11)) {
    digits = '55' + digits;
  }
  if (digits.length < 10 || digits.length > 15) {
    throw new Error('Número inválido. Use o formato +55 34 9 8816-0585.');
  }
  if (digits.startsWith('55') && digits.length !== 12 && digits.length !== 13) {
    throw new Error('Número brasileiro inválido. Use DDD + número, como +55 34 9 8816-0585.');
  }
  return digits;
}

export function hasReadableContrast(hex: string): boolean {
  const color = hex.replace('#', '');
  if (color.length !== 6) {
    return false;
  }
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance <= 0.62;
}

function toWebsiteUrl(value: string): string {
  const withProtocol = /^https?:\/\//i.test(value) ? value : 'https://' + value;
  try {
    const url = new URL(withProtocol);
    if (!url.hostname.includes('.')) {
      throw new Error('invalid');
    }
    return url.toString();
  } catch {
    throw new Error('Informe um site válido, como https://adamis.dev.br.');
  }
}

function toSocialUrl(value: string, host: string, pathHost: string): string {
  if (/^https?:\/\//i.test(value) || value.toLowerCase().includes(host)) {
    return toWebsiteUrl(value);
  }
  const user = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9._-]+$/.test(user)) {
    throw new Error('Informe um usuário válido ou o link completo.');
  }
  return 'https://' + pathHost + '/' + user;
}

function toTikTokUrl(value: string): string {
  if (/^https?:\/\//i.test(value) || value.toLowerCase().includes('tiktok.com')) {
    return toWebsiteUrl(value);
  }
  const user = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9._]+$/.test(user)) {
    throw new Error('Informe um usuário válido do TikTok ou o link completo.');
  }
  return 'https://www.tiktok.com/@' + user;
}

function toEmailUrl(value: string): string {
  const email = value.replace(/^mailto:/i, '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail válido.');
  }
  return 'mailto:' + email;
}
