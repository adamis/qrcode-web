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
