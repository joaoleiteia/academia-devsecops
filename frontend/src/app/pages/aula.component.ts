import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { StateService } from '../state.service';
import { TrustPipe } from '../trust.pipe';
import { VideoCardComponent } from '../video-card.component';
import { Lesson, LessonRef, UNITS } from '../models';

interface Part { html?: string; vid?: string; }

@Component({
  selector: 'app-aula',
  standalone: true,
  imports: [RouterLink, FormsModule, TrustPipe, VideoCardComponent],
  template: `
@if (!ref) {
  <div class="wrap"><div class="panel"><h1>Aula não encontrada</h1><a class="btn" routerLink="/formacao">Voltar ao curso</a></div></div>
} @else if (!st.hasLesson(ref.id)) {
  <div class="wrap">
    <p class="small muted"><a routerLink="/formacao">Curso</a> / Módulo {{ ref.m }}</p>
    <div class="panel">
      <h1>Aula {{ st.num(ref) }}: {{ ref.t }}</h1>
      <p>Esta aula ainda está em preparação. As aulas são desenvolvidas uma de cada vez, à medida que concluis as anteriores, para ajustar o nível aos teus resultados.</p>
      <p class="muted">Agendada para {{ st.fmt(ref.date) }}. Quando terminares a aula anterior, pede ao Claude a Aula {{ st.num(ref) }}.</p>
      <a class="btn" routerLink="/formacao">Voltar ao curso</a>
    </div>
  </div>
} @else if (!lesson) {
  <div class="wrap"><p class="muted">A carregar a aula…</p></div>
} @else {
<div class="wrap">
  <p class="small muted"><a routerLink="/formacao">Curso</a> / Módulo {{ ref.m }}: {{ st.modules[ref.m].t }}</p>
  <h1>Aula {{ st.num(ref) }}: {{ ref.t }}</h1>
  <div class="player"><div>
    <div class="lcard">
      <div class="uhead">Parte {{ ui + 1 }} de {{ units.length }}: {{ units[ui][1] }}, cerca de {{ st.hm(units[ui][2]) }}</div>
      <div>
      @switch (tab) {
        @case ('intro') { <div [innerHTML]="lesson.intro | trust"></div> }
        @case ('teoria') {
          @for (p of theory; track $index) {
            @if (p.vid) { <app-video-card [key]="p.vid" /> } @else { <div [innerHTML]="p.html | trust"></div> }
          }
        }
        @case ('slides') {
          <div class="row" style="justify-content:space-between;margin-bottom:10px">
            <span class="muted">Slide {{ si + 1 }} de {{ lesson.slides.length }}</span>
            <span class="row"><button class="btn" (click)="slide(-1)">Anterior</button><button class="btn" (click)="slide(1)">Seguinte</button></span>
          </div>
          <div class="deck" tabindex="0" aria-label="Apresentação; usa as setas para navegar">
            <section class="slide"><div class="k">{{ lesson.slides[si].k }}</div><h3>{{ lesson.slides[si].t }}</h3><div [innerHTML]="lesson.slides[si].b | trust"></div></section>
          </div>
          <p class="muted small">Usa as setas do teclado ou os botões. A posição fica guardada para retomares mais tarde.</p>
        }
        @case ('lab') {
          <h2>Objetivo</h2><p [innerHTML]="lesson.lab.obj | trust"></p>
          <div class="two">
            <div><h3>Pré-requisitos</h3><p [innerHTML]="lesson.lab.pre | trust"></p></div>
            <div><h3>Ferramentas</h3><p [innerHTML]="lesson.lab.tools | trust"></p></div>
            <div><h3>Ambiente</h3><p [innerHTML]="lesson.lab.env | trust"></p></div>
          </div>
          <div class="row" style="margin-top:16px">
            <div style="flex:1"><div class="bar"><i [style.width.%]="labPct"></i></div></div>
            <span class="muted small">{{ labDone }} de {{ lesson.lab.steps.length }} passos</span>
          </div>
          @for (s of lesson.lab.steps; track $index; let i = $index) {
            <div class="step">
              <label class="chk"><input type="checkbox" [checked]="!!labs[i]" (change)="toggleStep(i, $event)"> Passo {{ i + 1 }}: {{ s.t }}</label>
              <pre><button class="btn copy" (click)="st.copy(s.c)">Copiar</button><code>{{ s.c }}</code></pre>
              <p class="muted small" [innerHTML]="s.e | trust"></p>
              @if (s.v) { <app-video-card [key]="s.v" /> }
            </div>
          }
          <h2>Resultado esperado</h2><p [innerHTML]="lesson.lab.expected | trust"></p>
          <h2>Problemas comuns</h2>
          <div class="scroll"><table class="stack"><thead><tr><th>Sintoma</th><th>Solução</th></tr></thead><tbody>
            @for (r of lesson.lab.issues; track $index) { <tr><td [innerHTML]="r[0] | trust"></td><td [innerHTML]="r[1] | trust"></td></tr> }
          </tbody></table></div>
        }
        @case ('ex') {
          <p class="muted">Tenta primeiro. A solução proposta só fica disponível depois de escreveres e guardares a tua resposta.</p>
          @for (e of lesson.ex; track e.id) {
            <div class="q">
              <span class="tag" [class.warn]="e.lvl === 'Avançado'" [class.go]="e.lvl === 'Intermédio'">{{ e.lvl }}</span>
              <p><strong>{{ e.q }}</strong></p>
              <label class="muted small" [for]="'t-' + e.id">A tua resposta</label>
              <textarea [id]="'t-' + e.id" [(ngModel)]="draft[e.id]"></textarea>
              <div class="row" style="margin-top:10px">
                <button class="btn" (click)="saveEx(e.id)">Guardar resposta</button>
                <button class="btn" [disabled]="!canSol(e.id)" (click)="showSol[e.id] = true">Ver solução proposta</button>
              </div>
              @if (showSol[e.id]) {
                <div class="fb ok"><strong>Solução proposta.</strong> <span [innerHTML]="e.sol | trust"></span><br><span class="muted small">Compara com a tua: se a tua ordem ou justificação for diferente mas bem fundamentada, também está certa.</span></div>
              }
            </div>
          }
        }
        @case ('teste') {
          <p class="muted">{{ lesson.quiz.length }} perguntas: escolha múltipla, interpretação e desafio prático. Precisas de 70% para concluir a aula. As correções aparecem depois de submeteres.</p>
          <form (ngSubmit)="submit()">
            @for (q of lesson.quiz; track $index; let i = $index) {
              <fieldset class="q" style="border:1px solid var(--line)">
                <legend><strong>{{ i + 1 }}. {{ q.q }}</strong></legend>
                @for (o of q.o; track $index; let j = $index) {
                  <label><input type="radio" [name]="'q' + i" [value]="j" [(ngModel)]="answers[i]"> <span>{{ o }}</span></label>
                }
                @if (submitted) {
                  <div class="fb" [class.ok]="right(i)" [class.no]="!right(i)">
                    <strong>{{ right(i) ? 'Certo.' : (answers[i] === undefined || answers[i] === null ? 'Sem resposta.' : 'Errado.') }}</strong>
                    Resposta correta: {{ q.o[q.a] }}. <span [innerHTML]="q.x | trust"></span>
                  </div>
                }
              </fieldset>
            }
            <div class="row"><button class="btn pink" type="submit">Submeter respostas</button><span class="big" style="font-size:28px">{{ submitted ? score + '%' : '' }}</span></div>
          </form>
          @if (hist.length) {
            <h3>Histórico</h3>
            <div class="scroll"><table><thead><tr><th>Data</th><th>Resultado</th></tr></thead><tbody>
              @for (h of hist; track h.date) { <tr><td>{{ dt(h.date) }}</td><td>{{ h.score }}%</td></tr> }
            </tbody></table></div>
          }
        }
        @case ('resumo') { <div [innerHTML]="lesson.summary | trust"></div> }
      }
      </div>
    </div>
    <div class="pnav">
      @if (ui > 0) { <button class="btn" (click)="go(units[ui - 1][0])">Anterior: {{ units[ui - 1][1] }}</button> } @else { <span></span> }
      @if (ui < units.length - 1) { <button class="btn solid" (click)="go(units[ui + 1][0])">Seguinte: {{ units[ui + 1][1] }}</button> }
      @else if (nextRef) { <a class="btn solid" [routerLink]="['/aula', nextRef.id]">Ir para a aula seguinte</a> }
    </div>
  </div>
  <aside class="sticky">
    <div class="card" style="padding:14px">
      <div class="row" style="justify-content:space-between;padding:4px 8px 10px"><strong>Conteúdo da aula</strong><span class="muted small">{{ st.uDone(ref.id) }}/{{ units.length }}</span></div>
      <div class="bar" style="margin:0 8px 10px"><i [style.width.%]="st.lpct(ref.id)"></i></div>
      @for (u of units; track u[0]) {
        <button class="unit" [class.on]="tab === u[0]" (click)="go(u[0])">
          <span class="g" [class]="'g ' + (st.unitSeen(ref.id, u[0]) ? 'ok' : tab === u[0] ? 'run' : 'avail')"></span>
          <span>{{ u[1] }}</span><span class="muted small">{{ st.hm(u[2]) }}</span>
        </button>
      }
      <div style="padding:12px 8px 4px">
        @if (st.S.done[ref.id]) { <span class="tag ok">Aula concluída</span> }
        @else if (st.best(ref.id) >= 70) { <button class="btn solid" style="width:100%" (click)="finish()">Marcar aula como concluída</button> }
        @else { <span class="tag warn">Para concluir: 70% ou mais na avaliação (melhor resultado: {{ st.best(ref.id) < 0 ? 'sem tentativas' : st.best(ref.id) + '%' }})</span> }
      </div>
    </div>
    <div class="card" style="margin-top:14px">
      <strong>Neste módulo</strong>
      @for (x of modLessons; track x.id) {
        <div class="les" style="padding-inline:0">
          <span class="g" [class]="'g ' + st.glyph(x, ref.id)"></span>
          <span class="small">{{ st.num(x) }} {{ x.t }}</span><span></span>
        </div>
      }
      <a class="small" routerLink="/formacao">Ver todo o conteúdo</a>
    </div>
  </aside></div>
</div>
}
`
})
export class AulaComponent implements OnInit, OnDestroy {
  units = UNITS;
  ref?: LessonRef;
  lesson: Lesson | null = null;
  tab = 'intro';
  theory: Part[] = [];
  draft: Record<string, string> = {};
  showSol: Record<string, boolean> = {};
  answers: (number | null | undefined)[] = [];
  submitted = false;
  score = 0;
  private sub?: Subscription;

  constructor(public st: StateService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe(pm => void this.open(pm.get('id') || ''));
  }
  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  private async open(id: string): Promise<void> {
    this.ref = this.st.ref(id);
    this.lesson = null;
    this.submitted = false;
    this.answers = [];
    this.showSol = {};
    if (!this.ref) return;
    const l = await this.st.getLesson(id);
    if (!l) return;
    this.theory = this.split(l.theory);
    this.draft = {};
    l.ex.forEach(e => (this.draft[e.id] = this.st.S.ex[id + '/' + e.id] || ''));
    this.tab = this.st.S.tab[id] || 'intro';
    this.lesson = l;
    this.markSeen();
    window.scrollTo(0, 0);
  }

  private split(html: string): Part[] {
    const out: Part[] = [];
    const re = /\[\[video:(\w+)\]\]/g;
    let last = 0, m: RegExpExecArray | null;
    while ((m = re.exec(html))) {
      if (m.index > last) out.push({ html: html.slice(last, m.index) });
      out.push({ vid: m[1] });
      last = m.index + m[0].length;
    }
    if (last < html.length) out.push({ html: html.slice(last) });
    return out;
  }

  private markSeen(): void {
    const id = this.ref!.id;
    this.st.S.units[id] = this.st.S.units[id] || {};
    if (!this.st.S.units[id][this.tab]) { this.st.S.units[id][this.tab] = 1; this.st.save(); }
  }

  get ui(): number { return Math.max(0, UNITS.findIndex(u => u[0] === this.tab)); }
  get si(): number { return Math.min(this.st.S.slide[this.ref!.id] || 0, this.lesson!.slides.length - 1); }
  get nextRef(): LessonRef | undefined {
    const i = this.st.ALL.findIndex(x => x.id === this.ref!.id);
    return this.st.ALL[i + 1];
  }
  get modLessons(): LessonRef[] { return this.st.lessonsOf(this.ref!.m).slice(0, 6); }
  get labs(): Record<number, boolean> { return this.st.S.labs[this.ref!.id] || {}; }
  get labDone(): number { return this.lesson!.lab.steps.filter((_, i) => this.labs[i]).length; }
  get labPct(): number { return this.labDone / this.lesson!.lab.steps.length * 100; }
  get hist() { return (this.st.S.quiz[this.ref!.id] || []).slice().reverse(); }

  go(tab: string): void {
    this.tab = tab;
    this.st.S.tab[this.ref!.id] = tab;
    this.markSeen();
    this.st.save();
    window.scrollTo(0, 0);
  }

  slide(d: number): void {
    const n = Math.max(0, Math.min(this.lesson!.slides.length - 1, this.si + d));
    this.st.S.slide[this.ref!.id] = n;
    this.st.save();
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (this.tab !== 'slides' || !this.lesson) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement?.tagName) || '')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); this.slide(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); this.slide(-1); }
  }

  toggleStep(i: number, e: Event): void {
    const id = this.ref!.id;
    this.st.S.labs[id] = this.st.S.labs[id] || {};
    this.st.S.labs[id][i] = (e.target as HTMLInputElement).checked;
    this.st.save();
  }

  saveEx(exId: string): void {
    this.st.S.ex[this.ref!.id + '/' + exId] = this.draft[exId] || '';
    this.st.save();
    this.st.toast('Resposta guardada');
  }
  canSol(exId: string): boolean {
    return (this.st.S.ex[this.ref!.id + '/' + exId] || '').trim().length >= 40;
  }

  right(i: number): boolean { return this.answers[i] === this.lesson!.quiz[i].a; }

  submit(): void {
    const quiz = this.lesson!.quiz;
    const wrong: string[] = [];
    let ok = 0;
    quiz.forEach((q, i) => { if (this.right(i)) ok++; else wrong.push(q.tag); });
    this.score = Math.round(ok / quiz.length * 100);
    this.submitted = true;
    const id = this.ref!.id;
    this.st.S.quiz[id] = (this.st.S.quiz[id] || []).concat([{ date: Date.now(), score: this.score, wrong }]);
    this.st.save();
    this.st.toast(this.score >= 70 ? 'Aprovado: já podes concluir a aula' : 'Abaixo de 70%: revê os tópicos assinalados e tenta de novo');
  }

  finish(): void {
    this.st.S.done[this.ref!.id] = Date.now();
    this.st.save();
    this.st.toast('Aula concluída');
  }

  dt(ms: number): string { return new Date(ms).toLocaleString('pt-PT'); }
}
