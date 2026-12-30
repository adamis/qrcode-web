import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import QRCode from 'qrcode';
import {
  QR_KINDS,
  QrKind,
  buildQrPayload,
  hasReadableContrast,
  kindOption
} from './qr-payload';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly kinds = QR_KINDS;
  readonly palette = ['#075E54', '#111111', '#1565C0', '#6A1B9A', '#C62828', '#EF6C00', '#00695C', '#37474F'];
  readonly apiUrl = 'https://adamis.dev.br/qrcode/api/qrcode';
  readonly apiExample = `{
  "tipo": "whatsapp",
  "valor": "+55 12 3456-7890",
  "cor": "#075E54"
}`;
  readonly apiWifiExample = `{
  "tipo": "wifi",
  "ssid": "MinhaRede",
  "senha": "senha123",
  "cor": "#075E54"
}`;

  kind: QrKind = 'whatsapp';
  value = '';
  senha = '';
  color = '#075E54';
  customColor = '#075E54';
  payload = '';
  previewUrl = '';
  downloadUrl = '';
  status = 'Escolha o tipo, preencha o campo e clique em Gerar QR Code.';
  error = '';
  apiHelpOpen = false;

  get currentKind() {
    return kindOption(this.kind);
  }

  get isWifi(): boolean {
    return this.kind === 'wifi';
  }

  selectKind(kind: QrKind): void {
    this.kind = kind;
    this.value = '';
    this.senha = '';
    this.clearResult('Escolha o tipo, preencha o campo e clique em Gerar QR Code.');
  }

  selectColor(color: string): void {
    if (!hasReadableContrast(color)) {
      this.error = 'Escolha uma cor mais escura para o QR Code continuar legível na câmera.';
      return;
    }
    this.color = color;
    this.customColor = color;
    this.error = '';
    if (this.payload) {
      void this.generate();
    }
  }

  onCustomColor(color: string): void {
    this.selectColor(color);
  }

  openApiHelp(): void {
    this.apiHelpOpen = true;
  }

  closeApiHelp(): void {
    this.apiHelpOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.apiHelpOpen) {
      this.closeApiHelp();
    }
  }

  async generate(): Promise<void> {
    try {
      this.payload = buildQrPayload(this.kind, this.value, this.senha);
      this.previewUrl = await QRCode.toDataURL(this.payload, {
        width: 320,
        margin: 1,
        color: { dark: this.color, light: '#FFFFFF' }
      });
      this.downloadUrl = await QRCode.toDataURL(this.payload, {
        width: 640,
        margin: 1,
        color: { dark: this.color, light: '#FFFFFF' }
      });
      this.error = '';
      this.status = 'QR Code gerado para ' + this.currentKind.label + '.';
    } catch (err) {
      this.clearResult(err instanceof Error ? err.message : 'Não foi possível gerar o QR Code.');
      this.error = this.status;
    }
  }

  async copyLink(): Promise<void> {
    if (!this.payload) {
      return;
    }
    await navigator.clipboard.writeText(this.payload);
    this.status = 'Conteúdo copiado: ' + this.payload;
  }

  savePng(): void {
    if (!this.downloadUrl) {
      return;
    }
    const link = document.createElement('a');
    link.href = this.downloadUrl;
    link.download = this.fileName();
    link.click();
    this.status = 'PNG salvo: ' + link.download;
  }

  openTarget(): void {
    if (!this.payload) {
      return;
    }
    if (this.isWifi) {
      void this.copyLink();
      return;
    }
    window.open(this.payload, '_blank', 'noopener');
  }

  private fileName(): string {
    const safe = this.payload.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    return 'qrcode-' + this.kind + '-' + (safe || 'arquivo') + '.png';
  }

  private clearResult(status: string): void {
    this.payload = '';
    this.previewUrl = '';
    this.downloadUrl = '';
    this.status = status;
    this.error = '';
  }
}
