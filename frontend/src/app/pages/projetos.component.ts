import { Component } from '@angular/core';
import { StateService } from '../state.service';

@Component({
  selector: 'app-projetos',
  standalone: true,
  template: `
<div class="wrap">
  <h1>Projetos integradores</h1>
  <p class="muted">Cada projeto simula trabalho real de uma equipa de engenharia. O enunciado completo (arquitetura, configurações, testes e critérios de avaliação detalhados) é entregue quando chegares ao módulo correspondente. Regista aqui o estado e as tuas evidências: links para o repositório, notas, decisões.</p>
  @for (p of st.projects; track p.id) {
    <div class="card" style="margin-bottom:14px">
      <div class="row" style="justify-content:space-between">
        <h2 style="margin:0">Projeto {{ p.id }}: {{ p.t }}</h2>
        <span class="tag">depois do Módulo {{ p.after }}</span>
      </div>
      <p>{{ p.d }}</p>
      <h3>Requisitos mínimos</h3>
      <ul>@for (r of p.req; track r) { <li>{{ r }}</li> }</ul>
      <div class="two"><div>
        <label class="small muted" [for]="'ps' + p.id">Estado</label>
        <select [id]="'ps' + p.id" (change)="setStatus(p.id, $event)">
          @for (o of options; track o) { <option [selected]="status(p.id) === o">{{ o }}</option> }
        </select>
      </div></div>
      <label class="small muted" [for]="'pn' + p.id" style="display:block;margin-top:10px">Evidências e documentação</label>
      <textarea [id]="'pn' + p.id" placeholder="Link do repositório, capturas descritas, decisões técnicas" [value]="notes(p.id)" (input)="setNotes(p.id, $event)"></textarea>
    </div>
  }
</div>
`
})
export class ProjetosComponent {
  options = ['Não iniciado', 'Em curso', 'Concluído'];
  private timer: any;
  constructor(public st: StateService) {}
  status(id: number): string { return this.st.S.projects[id]?.status || 'Não iniciado'; }
  notes(id: number): string { return this.st.S.projects[id]?.notes || ''; }
  setStatus(id: number, e: Event): void {
    this.st.S.projects[id] = Object.assign(this.st.S.projects[id] || {}, { status: (e.target as HTMLSelectElement).value });
    this.st.save();
    this.st.toast('Estado guardado');
  }
  setNotes(id: number, e: Event): void {
    const v = (e.target as HTMLTextAreaElement).value;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.st.S.projects[id] = Object.assign(this.st.S.projects[id] || {}, { notes: v });
      this.st.save();
    }, 700);
  }
}
