import { buildQrPayload, hasReadableContrast, toWhatsAppDigits } from './qr-payload';

describe('qr-payload', () => {
  it('monta o link do WhatsApp', () => {
    expect(toWhatsAppDigits('+55 34 9 8816-0585')).toBe('5534988160585');
    expect(buildQrPayload('whatsapp', '+55 34 9 8816-0585')).toBe('https://wa.me/5534988160585');
  });

  it('monta site, redes e e-mail', () => {
    expect(buildQrPayload('site', 'adamis.dev.br')).toBe('https://adamis.dev.br/');
    expect(buildQrPayload('instagram', '@adamis')).toBe('https://instagram.com/adamis');
    expect(buildQrPayload('facebook', 'adamis')).toBe('https://facebook.com/adamis');
    expect(buildQrPayload('tiktok', '@adamis')).toBe('https://www.tiktok.com/@adamis');
    expect(buildQrPayload('email', 'nome@email.com')).toBe('mailto:nome@email.com');
  });

  it('recusa cor clara demais', () => {
    expect(hasReadableContrast('#075E54')).toBeTrue();
    expect(hasReadableContrast('#FFFFFF')).toBeFalse();
  });
});
