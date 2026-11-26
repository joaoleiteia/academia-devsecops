import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** O HTML vem do conteúdo do próprio curso (backend), por isso é considerado de confiança. */
@Pipe({ name: 'trust', standalone: true })
export class TrustPipe implements PipeTransform {
  constructor(private s: DomSanitizer) {}
  transform(v: string | null | undefined): SafeHtml {
    return this.s.bypassSecurityTrustHtml(v ?? '');
  }
}
