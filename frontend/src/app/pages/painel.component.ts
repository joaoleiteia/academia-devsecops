import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateService } from '../state.service';
import { Module } from '../models';
import { UNITS } from '../models';

@Component({
  selector: 'app-painel',
  standalone: true,
  imports: [RouterLink],
  template: `
<section class="hero"><div class="wrap">
  <p class="when">Próxima aula, {{ st.fmtLong(l.date) }}</p>
  <h1 class="display">{{ l.t }}</h1>
  <p class="lead">Aula {{ st.num(l) }} de {{ cm.t }}. {{ status }}</p>
  <div class="row">
    <a class="btn solid" [routerLink]="['/aula', l.id]">{{ st.lpct(l.id) ? 'Continuar a aula' : 'Começar a aula' }}</a>
    <a class="btn" routerLink="/formacao">Ver o curso</a>
  </div>
  <ol class="track" aria-label="Módulos do curso">
    @for (m of st.modules; track m.id) {
      <li class="stg" [class.ok]="state(m) === 'ok'" [class.run]="state(m) === 'run'" [class.wait]="state(m) === 'wait'">
        <a routerLink="/formacao"><span class="node">{{ m.id }}</span><span class="sl">{{ m.t }}</span></a>
      </li>
    }
  </ol>
  <div class="stage-detail">
    <p><strong>Módulo {{ cm.id }}, {{ cm.t }}:</strong> {{ st.modDone(cm) }} de {{ cm.ls.length }} aulas concluídas.</p>
    <div class="chips">
      @for (x of st.lessonsOf(l.m); track x.id) {
        <a class="step-chip" [class.cur]="x.id === l.id" [routerLink]="['/aula', x.id]" [title]="x.t"><span class="g" [class]="'g ' + st.glyph(x, l.id)"></span>{{ st.num(x) }}</a>
      }
    </div>
  </div>
  <p class="summary">{{ summary }}</p>
</div></section>
<div class="wrap"><div class="home-cols">
  <section>
    <h2>Calendário</h2>
    <ol class="sched">
      @for (x of next; track x.id) {
        <li><a [routerLink]="['/aula', x.id]">
          <span class="day"><span class="wd">{{ st.wd(x.date) }}</span><span class="dn">{{ x.date.getDate() }}</span><span class="mo">{{ st.mo(x.date) }}</span></span>
          <span class="st"><b>Aula {{ st.num(x) }}</b>{{ x.t }}@if (!st.hasLesson(x.id)) {<span class="d2">Em preparação</span>}</span>
        </a></li>
      }
    </ol>
  </section>
  <section>
    <h2>Projetos</h2>
    <ol class="projlist">
      @for (p of st.projects; track p.id) {
        <li><a routerLink="/projetos">
          <span class="g sq" [class]="'g sq ' + pg(p.id)"></span>
          <span><b>{{ p.t }}</b><span class="d2">Depois do módulo {{ p.after }}. {{ pstatus(p.id) }}.</span></span>
        </a></li>
      }
    </ol>
  </section>
</div></div>
`
})
export class PainelComponent {
  constructor(public st: StateService) {}
  get l() { return this.st.curLesson(); }
  get cm(): Module { return this.st.modules[this.l.m]; }
  get next() { return this.st.ALL.filter(x => !this.st.S.done[x.id]).slice(0, 4); }
  get status(): string {
    if (!this.st.hasLesson(this.l.id)) return 'Esta aula ainda está em preparação.';
    if (!this.st.lpct(this.l.id)) return 'Começa pela introdução, demora cerca de 10 minutos.';
    const k = this.st.S.tab[this.l.id] || 'intro';
    const name = (UNITS.find(u => u[0] === k) || UNITS[0])[1];
    return 'Ficaste em ' + name.toLowerCase() + '.';
  }
  get summary(): string {
    const avg = this.st.avgScore();
    const days = this.st.S.days.length;
    return 'Concluíste ' + this.st.doneCount() + ' de ' + this.st.ALL.length + ' aulas' +
      (avg === null ? '' : ', com ' + avg + '% de média nos testes') + '.' +
      (days ? ' Estudaste em ' + days + (days === 1 ? ' dia.' : ' dias.') : '');
  }
  state(m: Module): string {
    return this.st.modDone(m) === m.ls.length ? 'ok' : m.id === this.l.m ? 'run' : 'wait';
  }
  pstatus(id: number): string { return this.st.S.projects[id]?.status || 'Não iniciado'; }
  pg(id: number): string { const s = this.pstatus(id); return s === 'Concluído' ? 'ok' : s === 'Em curso' ? 'run' : 'prep'; }
}
