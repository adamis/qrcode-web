'use strict';

const http = require('http');
const QRCode = require('qrcode');
const { QR_KINDS, buildQrPayload, hasReadableContrast } = require('./qr-payload');

const PORT = Number(process.env.API_PORT || 3000);
const DEFAULT_COLOR = '#075E54';
const MAX_BODY_BYTES = 8192;
const KIND_SET = new Set(QR_KINDS);

function corsHeaders(extra) {
  return Object.assign(
    {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    },
    extra || {}
  );
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, corsHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  }));
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('JSON grande demais.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function normalizeColor(raw) {
  if (raw == null || String(raw).trim() === '') {
    return DEFAULT_COLOR;
  }
  let color = String(raw).trim();
  if (!color.startsWith('#')) {
    color = '#' + color;
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    throw new Error('Cor inválida. Use o formato #075E54.');
  }
  return color.toUpperCase();
}

async function generatePng(body) {
  let json;
  try {
    json = JSON.parse(body || '{}');
  } catch {
    const err = new Error('JSON inválido.');
    err.status = 400;
    throw err;
  }

  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    const err = new Error('Envie um JSON com tipo, valor e cor.');
    err.status = 400;
    throw err;
  }

  const tipo = String(json.tipo ?? '').trim().toLowerCase();
  if (!KIND_SET.has(tipo)) {
    const err = new Error('Tipo inválido. Use whatsapp, site, instagram, facebook, tiktok, email ou wifi.');
    err.status = 400;
    throw err;
  }

  const cor = normalizeColor(json.cor);
  if (!hasReadableContrast(cor)) {
    const err = new Error('Escolha uma cor mais escura para o QR Code continuar legível na câmera.');
    err.status = 400;
    throw err;
  }

  const valor = tipo === 'wifi' ? (json.ssid ?? json.valor) : json.valor;
  const payload = buildQrPayload(tipo, valor, json.senha);
  return QRCode.toBuffer(payload, {
    type: 'png',
    width: 640,
    margin: 1,
    color: { dark: cor, light: '#FFFFFF' }
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (req.method === 'GET' && (path === '/api' || path === '/api/health' || path === '/health')) {
    sendJson(res, 200, {
      ok: true,
      uso: 'POST /qrcode/api/qrcode',
      json: { tipo: 'whatsapp', valor: '+55 12 3456-7890', cor: '#075E54' },
      wifi: { tipo: 'wifi', ssid: 'MinhaRede', senha: 'senha123', cor: '#075E54' },
      tipos: QR_KINDS,
      retorno: 'image/png'
    });
    return;
  }

  if (req.method === 'POST' && (path === '/api/qrcode' || path === '/qrcode')) {
    try {
      const png = await generatePng(await readBody(req));
      res.writeHead(200, corsHeaders({
        'Content-Type': 'image/png',
        'Content-Disposition': 'inline; filename="qrcode.png"',
        'Cache-Control': 'no-store',
        'Content-Length': png.length
      }));
      res.end(png);
    } catch (err) {
      sendJson(res, err.status || 400, { erro: err.message || 'Não foi possível gerar o QR Code.' });
    }
    return;
  }

  sendJson(res, 404, { erro: 'Rota não encontrada. Use POST /qrcode/api/qrcode.' });
}

function createServer() {
  return http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      sendJson(res, 500, { erro: err.message || 'Erro interno.' });
    });
  });
}

if (require.main === module) {
  createServer().listen(PORT, '127.0.0.1', () => {
    process.stdout.write('API QR Code em http://127.0.0.1:' + PORT + '\n');
  });
}

module.exports = { createServer, generatePng };
