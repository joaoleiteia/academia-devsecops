import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateService } from '../state.service';
import { Lesson, LessonRef } from '../models';

@Component({
  selector: 'app-labs',
  standalone: true,
  imports: [RouterLink],
  template: `
<div class="wrap">
  <h1>Laboratórios</h1>
  <p class="muted">Cada laboratório corre na tua máquina, num ambiente controlado. Marca cada passo à medida que o executas.</p>
  @for (x of items; track x.ref.id) {
    <div class="card" style="margin-bottom:12px">
      <h3 style="margin-top:0">Aula {{ st.num(x.ref) }}: {{ x.ref.t }}</h3>
      <p class="muted small">{{ x.lesson.lab.obj }}</p>
      <div class="row">
        <div style="flex:1"><div class="bar"><i [style.width.%]="pct(x)"></i></div></div>
        <span class="small">{{ done(x) }}/{{ x.lesson.lab.steps.length }}</span>
        <a class="btn" [routerLink]="['/aula', x.ref.id]" (click)="open(x.ref.id)">Abrir laboratório</a>
      </div>
    </div>
  }
  <p class="muted small">Os laboratórios das próximas aulas aparecem aqui quando as aulas forem desenvolvidas.</p>
</div>
`
})
export class LabsComponent implements OnInit {
  items: { ref: LessonRef; lesson: Lesson }[] = [];
  constructor(public st: StateService) {}
  async ngOnInit(): Promise<void> { this.items = await this.st.loadAllLessons(); }
  done(x: { ref: LessonRef; lesson: Lesson }): number {
    const c = this.st.S.labs[x.ref.id] || {};
    return x.lesson.lab.steps.filter((_, i) => c[i]).length;
  }
  pct(x: { ref: LessonRef; lesson: Lesson }): number { return this.done(x) / x.lesson.lab.steps.length * 100; }
  open(id: string): void { this.st.S.tab[id] = 'lab'; this.st.save(); }
}
