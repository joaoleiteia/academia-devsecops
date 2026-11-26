import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateService } from '../state.service';
import { LessonRef, QuizAttempt } from '../models';

@Component({
  selector: 'app-testes',
  standalone: true,
  imports: [RouterLink],
  template: `
<div class="wrap">
  <h1>Testes</h1>
  <div class="grid">
    <div class="card"><div class="muted small">Tentativas</div><div class="big">{{ rows.length }}</div></div>
    <div class="card"><div class="muted small">Melhor média por aula</div><div class="big">{{ avgBest }}</div></div>
  </div>
  <h2>Matérias a rever</h2>
  @if (tags.length) {
    <p>Com base nos erros da última tentativa de cada teste:</p>
    <div class="row">@for (t of tags; track t[0]) { <span class="tag warn">{{ t[0] }} ({{ t[1] }})</span> }</div>
  } @else {
    <p class="muted">Ainda não há erros registados. Faz o teste da aula para veres aqui o que precisas de rever.</p>
  }
  <h2>Testes disponíveis</h2>
  @for (l of lessons; track l.id) {
    <div class="les">
      <span class="n">{{ st.num(l) }}</span><span>{{ l.t }}</span>
      <span class="act">
        <span class="tag" [class.ok]="st.best(l.id) >= 70">{{ st.best(l.id) < 0 ? 'Por fazer' : 'Melhor: ' + st.best(l.id) + '%' }}</span>
        <a class="btn" [routerLink]="['/aula', l.id]" (click)="goTo(l.id)">Fazer teste</a>
      </span>
    </div>
  }
  @if (rows.length) {
    <h2>Histórico completo</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>Aula</th><th>Data</th><th>Resultado</th></tr></thead><tbody>
      @for (r of rows; track r.a.date) {
        <tr><td>{{ st.num(r.l) }} {{ r.l.t }}</td><td>{{ dt(r.a.date) }}</td><td>{{ r.a.score }}%</td></tr>
      }
    </tbody></table></div>
  }
</div>
`
})
export class TestesComponent {
  constructor(public st: StateService) {}
  get lessons(): LessonRef[] { return this.st.ALL.filter(l => this.st.hasLesson(l.id)); }
  get rows(): { l: LessonRef; a: QuizAttempt }[] {
    const out: { l: LessonRef; a: QuizAttempt }[] = [];
    for (const [id, h] of Object.entries(this.st.S.quiz)) {
      const l = this.st.ref(id);
      if (l) h.forEach(a => out.push({ l, a }));
    }
    return out.sort((x, y) => y.a.date - x.a.date);
  }
  get avgBest(): string {
    const ids = Object.keys(this.st.S.quiz);
    return ids.length ? Math.round(ids.reduce((a, id) => a + this.st.best(id), 0) / ids.length) + '%' : '–';
  }
  get tags(): [string, number][] {
    const w: Record<string, number> = {};
    for (const h of Object.values(this.st.S.quiz)) {
      const last = h[h.length - 1];
      (last?.wrong || []).forEach(t => (w[t] = (w[t] || 0) + 1));
    }
    return Object.entries(w).sort((a, b) => b[1] - a[1]);
  }
  goTo(id: string): void { this.st.S.tab[id] = 'teste'; this.st.save(); }
  dt(ms: number): string { return new Date(ms).toLocaleString('pt-PT'); }
}
