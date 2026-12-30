# Gerador de QR Code

Tela web e API para gerar QR Code de WhatsApp, site, Instagram, Facebook, TikTok, e-mail e Wi-Fi.

Produção: [https://adamis.dev.br/qrcode/](https://adamis.dev.br/qrcode/)

## API

`POST https://adamis.dev.br/qrcode/api/qrcode`

Envie JSON com `tipo`, `valor` e `cor`. A resposta é a imagem PNG do QR Code.

```json
{
  "tipo": "whatsapp",
  "valor": "+55 12 3456-7890",
  "cor": "#075E54"
}
```

Tipos aceitos: `whatsapp`, `site`, `instagram`, `facebook`, `tiktok`, `email`, `wifi`.

Wi-Fi:

```json
{
  "tipo": "wifi",
  "ssid": "MinhaRede",
  "senha": "senha123",
  "cor": "#075E54"
}
```

```bash
curl -X POST https://adamis.dev.br/qrcode/api/qrcode \
  -H "Content-Type: application/json" \
  -d "{\"tipo\":\"whatsapp\",\"valor\":\"+55 12 3456-7890\",\"cor\":\"#075E54\"}" \
  --output qrcode.png
```

Consulta rápida: `GET https://adamis.dev.br/qrcode/api/`

## Desenvolvimento

```bash
npm start
npm run start:api
npm run test:api
```

A tela Angular sobe em `http://localhost:4200/`. A API local fica em `http://127.0.0.1:3000/api/qrcode`.
