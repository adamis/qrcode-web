import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('cria a tela do gerador', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('mostra os tipos de QR Code', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('WhatsApp');
    expect(compiled.textContent).toContain('Instagram');
    expect(compiled.textContent).toContain('TikTok');
    expect(compiled.textContent).toContain('E-mail');
    expect(compiled.textContent).toContain('Wi-Fi');
    expect(compiled.textContent).toContain('Como usar a API');
  });

  it('abre o popup da API', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const link = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find((button) => button.textContent?.includes('Como usar a API'));
    link?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.apiHelpOpen).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('POST');
    expect(fixture.nativeElement.textContent).toContain('https://adamis.dev.br/qrcode/api/qrcode');
  });

  it('deixa o telefone vazio e usa o placeholder padrao', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(fixture.componentInstance.value).toBe('');
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('+55 12 3456-7890');
  });
});
