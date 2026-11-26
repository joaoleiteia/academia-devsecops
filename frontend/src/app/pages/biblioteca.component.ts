import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateService } from '../state.service';
import { Lesson, LessonRef } from '../models';

@Component({
  selector: 'app-biblioteca',
  standalone: true,
  imports: [RouterLink],
  template: `
<div class="wrap">
  <h1>Biblioteca</h1>
  <p class="muted">Documentação oficial, comandos das aulas e cópia de segurança do progresso.</p>
  <label class="small muted" for="libq">Pesquisar</label>
  <input type="text" id="libq" placeholder="por exemplo: ssh, docker, owasp" (input)="q = $any($event.target).value.toLowerCase().trim()">
  <div class="grid" style="margin-top:16px">
    @for (g of st.library; track g.group) {
      <div class="card"><h3 style="margin-top:0">{{ g.group }}</h3>
        <ul style="padding-left:18px;margin:0">
          @for (l of g.links; track l.url) { @if (match(l.name + ' ' + g.group)) { <li><a [href]="l.url" target="_blank" rel="noopener">{{ l.name }}</a></li> } }
        </ul>
      </div>
    }
  </div>
  <h2>Comandos das aulas</h2>
  @for (c of cmds; track $index) {
    @if (match(c.t + ' ' + c.c)) {
      <div><h3>{{ c.t }} <span class="tag">Aula {{ st.num(c.ref) }}</span></h3>
        <pre><button class="btn copy" (click)="st.copy(c.c)">Copiar</button><code>{{ c.c }}</code></pre></div>
    }
  }
  <h2>Slides e apontamentos</h2>
  @for (x of lessons; track x.ref.id) {
    <div class="les"><span class="n">{{ st.num(x.ref) }}</span><span>{{ x.ref.t }}</span>
      <span class="act"><a class="btn" [routerLink]="['/aula', x.ref.id]" (click)="open(x.ref.id, 'slides')">Slides</a> <a class="btn" [routerLink]="['/aula', x.ref.id]" (click)="open(x.ref.id, 'resumo')">Resumo</a></span></div>
  }
  <h2>Cópia de segurança do progresso</h2>
  <p class="muted small">O progresso fica guardado no servidor. Se quiseres uma cópia, copia o texto abaixo; para restaurar, cola uma cópia e carrega em Restaurar.</p>
  <div class="row"><button class="btn" (click)="exp()">Copiar progresso</button><button class="btn" (click)="imp(bk.value)">Restaurar a partir do texto</button></div>
  <textarea #bk style="margin-top:10px" placeholder="Cola aqui uma cópia para restaurar"></textarea>
</div>
`
})
export class BibliotecaComponent implements OnInit {
  q = '';
  lessons: { ref: LessonRef; lesson: Lesson }[] = [];
  cmds: { ref: LessonRef; t: string; c: string }[] = [];
  constructor(public st: StateService) {}
  async ngOnInit(): Promise<void> {
    this.lessons = await this.st.loadAllLessons();
    this.cmds = this.lessons.flatMap(x => x.lesson.lab.steps.map(s => ({ ref: x.ref, t: s.t, c: s.c })));
  }
  match(s: string): boolean { return !this.q || s.toLowerCase().includes(this.q); }
  open(id: string, tab: string): void { this.st.S.tab[id] = tab; this.st.save(); }
  async exp(): Promise<void> { await this.st.copy(JSON.stringify(this.st.S)); }
  imp(text: string): void {
    try {
      const o = JSON.parse(text);
      if (typeof o !== 'object' || !o || !o.done) throw new Error('inválido');
      this.st.restore(o);
      this.st.toast('Progresso restaurado');
    } catch { this.st.toast('O texto não é uma cópia válida'); }
  }
}
