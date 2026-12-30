import { buildQrPayload, hasReadableContrast, toWhatsAppDigits, toWifiPayload } from './qr-payload';

describe('qr-payload', () => {
  it('monta o link do WhatsApp', () => {
    expect(toWhatsAppDigits('+55 12 3456-7890')).toBe('551234567890');
    expect(buildQrPayload('whatsapp', '+55 12 3456-7890')).toBe('https://wa.me/551234567890');
  });

  it('monta site, redes e e-mail', () => {
    expect(buildQrPayload('site', 'adamis.dev.br')).toBe('https://adamis.dev.br/');
    expect(buildQrPayload('instagram', '@adamis')).toBe('https://instagram.com/adamis');
    expect(buildQrPayload('facebook', 'adamis')).toBe('https://facebook.com/adamis');
    expect(buildQrPayload('tiktok', '@adamis')).toBe('https://www.tiktok.com/@adamis');
    expect(buildQrPayload('email', 'nome@email.com')).toBe('mailto:nome@email.com');
  });

  it('monta o QR Code de Wi-Fi', () => {
    expect(toWifiPayload('MinhaRede', 'senha123')).toBe('WIFI:T:WPA;S:MinhaRede;P:senha123;;');
    expect(buildQrPayload('wifi', 'MinhaRede', 'senha123')).toBe('WIFI:T:WPA;S:MinhaRede;P:senha123;;');
    expect(buildQrPayload('wifi', 'Rede Aberta', '')).toBe('WIFI:T:nopass;S:Rede Aberta;P:;;');
  });

  it('recusa cor clara demais', () => {
    expect(hasReadableContrast('#075E54')).toBeTrue();
    expect(hasReadableContrast('#FFFFFF')).toBeFalse();
  });
});
