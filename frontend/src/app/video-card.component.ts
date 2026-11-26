import { Component, Input } from '@angular/core';
import { StateService } from './state.service';

@Component({
  selector: 'app-video-card',
  standalone: true,
  template: `
@if (v) {
<div class="vcard">
  <a class="vthumb" [href]="v.u" target="_blank" rel="noopener" [attr.aria-label]="'Ver no YouTube: ' + v.t"><svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" rx="8" fill="#0a2540"/><circle cx="80" cy="45" r="22" fill="#fff" opacity=".95"/><path d="M73 33l19 12-19 12z" fill="#0a2540"/></svg></a>
  <div>
    <div class="muted small">Vídeo · {{ v.lang }}{{ v.dur ? ' · ' + v.dur : '' }}</div>
    <a class="vtitle" [href]="v.u" target="_blank" rel="noopener">{{ v.t }}</a>
    <p class="small" style="margin:.3em 0 .5em">{{ v.why }}</p>
    <label class="small row" style="gap:8px;cursor:pointer"><input type="checkbox" [checked]="!!st.S.vids[key]" (change)="toggle($event)"> Já vi este vídeo</label>
  </div>
</div>
}
`
})
export class VideoCardComponent {
  @Input({ required: true }) key!: string;
  constructor(public st: StateService) {}
  get v() { return this.st.videos[this.key]; }
  toggle(e: Event): void {
    const on = (e.target as HTMLInputElement).checked;
    this.st.S.vids[this.key] = on;
    this.st.save();
    this.st.toast(on ? 'Vídeo marcado como visto' : 'Marcação removida');
  }
}
