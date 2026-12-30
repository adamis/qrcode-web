'use strict';

const QR_KINDS = ['whatsapp', 'site', 'instagram', 'facebook', 'tiktok', 'email', 'wifi'];

function buildQrPayload(kind, raw, senha) {
  const value = String(raw ?? '').trim();
  if (!value) {
    throw new Error(kind === 'wifi' ? 'Informe o nome da rede Wi-Fi.' : 'Preencha o campo para gerar o QR Code.');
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
    case 'wifi':
      return toWifiPayload(value, senha ?? '');
    default:
      throw new Error('Tipo de QR Code inválido.');
  }
}

function toWhatsAppDigits(raw) {
  let digits = String(raw).replace(/\D/g, '');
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
    throw new Error('Número inválido. Use o formato +55 12 3456-7890.');
  }
  if (digits.startsWith('55') && digits.length !== 12 && digits.length !== 13) {
    throw new Error('Número brasileiro inválido. Use DDD + número, como +55 12 3456-7890.');
  }
  return digits;
}

function hasReadableContrast(hex) {
  const color = String(hex).replace('#', '');
  if (color.length !== 6) {
    return false;
  }
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance <= 0.62;
}

function toWebsiteUrl(value) {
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

function toSocialUrl(value, host, pathHost) {
  if (/^https?:\/\//i.test(value) || value.toLowerCase().includes(host)) {
    return toWebsiteUrl(value);
  }
  const user = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9._-]+$/.test(user)) {
    throw new Error('Informe um usuário válido ou o link completo.');
  }
  return 'https://' + pathHost + '/' + user;
}

function toTikTokUrl(value) {
  if (/^https?:\/\//i.test(value) || value.toLowerCase().includes('tiktok.com')) {
    return toWebsiteUrl(value);
  }
  const user = value.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9._]+$/.test(user)) {
    throw new Error('Informe um usuário válido do TikTok ou o link completo.');
  }
  return 'https://www.tiktok.com/@' + user;
}

function toEmailUrl(value) {
  const email = value.replace(/^mailto:/i, '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail válido.');
  }
  return 'mailto:' + email;
}

function toWifiPayload(ssid, senha) {
  const network = String(ssid ?? '').trim();
  if (!network) {
    throw new Error('Informe o nome da rede Wi-Fi.');
  }
  if (network.length > 32) {
    throw new Error('O nome da rede Wi-Fi pode ter no máximo 32 caracteres.');
  }
  const password = String(senha ?? '');
  if (password.length > 63) {
    throw new Error('A senha do Wi-Fi pode ter no máximo 63 caracteres.');
  }
  const security = password ? 'WPA' : 'nopass';
  return 'WIFI:T:' + security + ';S:' + escapeWifi(network) + ';P:' + escapeWifi(password) + ';;';
}

function escapeWifi(value) {
  return String(value).replace(/([\\;,:"])/g, '\\$1');
}

module.exports = {
  QR_KINDS,
  buildQrPayload,
  toWhatsAppDigits,
  toWifiPayload,
  hasReadableContrast
};
