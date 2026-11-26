import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateService } from '../state.service';
import { GOALS, LMIN, Module } from '../models';

@Component({
  selector: 'app-formacao',
  standalone: true,
  imports: [RouterLink],
  template: `
<section class="hero"><div class="wrap">
  <h1 class="display">DevSecOps e segurança em pipelines CI/CD</h1>
  <p class="lead">Do primeiro terminal Linux a uma pipeline empresarial que bloqueia código inseguro antes de chegar a produção. {{ st.ALL.length }} aulas em {{ st.modules.length }} módulos, com laboratórios, testes e 5 projetos, ao ritmo de duas aulas por semana (terça e sábado).</p>
</div></section>
<div class="wrap"><div class="course"><div>
  <section class="panel">
    <h2>O que vais aprender</h2>
    <ul class="learn">@for (g of goals; track g) {<li>{{ g }}</li>}</ul>
  </section>
  <h2>Antes de começar</h2>
  <p>Precisas de saber programar numa linguagem qualquer e de um computador com 10 GB livres. Linux, redes, cloud e segurança são ensinados desde o início, no módulo 0.</p>
  <h2>Conteúdo</h2>
  <p class="muted">Cada aula tem introdução, teoria, slides, laboratório, exercícios, avaliação e resumo. Uma aula conta como concluída quando tens 70% ou mais no teste.</p>
  <ol class="vtrack">
    @for (m of st.modules; track m.id) {
      <li class="vstg" [class.ok]="state(m) === 'ok'" [class.run]="state(m) === 'run'" [class.wait]="state(m) === 'wait'">
        <details [open]="m.id === l.m">
          <summary>
            <span class="node">{{ m.id }}</span>
            <span><strong>{{ m.t }}</strong><span class="sub">{{ m.ls.length }} aulas, cerca de {{ st.hm(m.ls.length * lmin) }}@if (st.modDone(m)) {, {{ st.modDone(m) }} concluídas}</span></span>
          </summary>
          <div class="jobs">
            @for (x of st.lessonsOf(m.id); track x.id) {
              @if (st.hasLesson(x.id)) {
                <a class="job" [routerLink]="['/aula', x.id]">
                  <span class="g" [class]="'g ' + g(x.id)"></span>
                  <span><b>{{ st.num(x) }}</b> {{ x.t }}<span class="d2">{{ label(x.id) }}</span></span>
                  <span class="d">{{ st.fmt(x.date) }}</span>
                </a>
              } @else {
                <div class="job off">
                  <span class="g prep"></span>
                  <span><b>{{ st.num(x) }}</b> {{ x.t }}<span class="d2">Em preparação</span></span>
                  <span class="d">{{ st.fmt(x.date) }}</span>
                </div>
              }
            }
            @if (m.p) {
              <a class="job proj" routerLink="/projetos">
                <span class="g prep sq"></span>
                <span><b>P{{ m.p }}</b> Projeto: {{ st.projects[m.p - 1].t }}</span>
                <span class="d">semana de {{ st.fmt(m.pweek!) }}</span>
              </a>
            }
          </div>
        </details>
      </li>
    }
  </ol>
</div>
<aside class="sticky"><div class="panel">
  <p class="muted" style="margin:0">Concluído</p>
  <div class="pctbig">{{ pct }}%</div>
  <div class="bar" style="margin:8px 0 16px"><i [style.width.%]="pct"></i></div>
  <a class="btn solid" style="width:100%" [routerLink]="['/aula', l.id]">{{ st.lpct(l.id) ? 'Continuar a aula ' : 'Começar a aula ' }}{{ st.num(l) }}</a>
</div></aside></div></div>
`
})
export class FormacaoComponent {
  goals = GOALS;
  lmin = LMIN;
  constructor(public st: StateService) {}
  get l() { return this.st.curLesson(); }
  get pct(): number { return Math.round(this.st.doneCount() / this.st.ALL.length * 100); }
  state(m: Module): string {
    return this.st.modDone(m) === m.ls.length ? 'ok' : m.id === this.l.m ? 'run' : 'wait';
  }
  g(id: string): string { return this.st.S.done[id] ? 'ok' : this.st.lpct(id) ? 'run' : 'avail'; }
  label(id: string): string {
    return this.st.S.done[id] ? 'Concluída' : this.st.lpct(id) ? this.st.lpct(id) + '% feita' : 'Disponível';
  }
}
