'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('./index');
const { buildQrPayload, toWhatsAppDigits, toWifiPayload } = require('./qr-payload');

describe('API QR Code', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = 'http://127.0.0.1:' + address.port;
  });

  after(async () => {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  });

  it('monta o mesmo payload do WhatsApp da tela', () => {
    assert.equal(toWhatsAppDigits('+55 12 3456-7890'), '551234567890');
    assert.equal(buildQrPayload('whatsapp', '+55 12 3456-7890'), 'https://wa.me/551234567890');
  });

  it('devolve PNG no POST com tipo, valor e cor', async () => {
    const response = await fetch(baseUrl + '/api/qrcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'whatsapp',
        valor: '+55 12 3456-7890',
        cor: '#075E54'
      })
    });
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  });

  it('gera PNG de Wi-Fi com ssid e senha', async () => {
    assert.equal(toWifiPayload('MinhaRede', 'senha123'), 'WIFI:T:WPA;S:MinhaRede;P:senha123;;');
    const response = await fetch(baseUrl + '/api/qrcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'wifi',
        ssid: 'MinhaRede',
        senha: 'senha123',
        cor: '#075E54'
      })
    });
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  });

  it('recusa tipo inválido', async () => {
    const response = await fetch(baseUrl + '/api/qrcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: 'sms', valor: '123', cor: '#075E54' })
    });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.match(body.erro, /Tipo inválido/);
  });
});
