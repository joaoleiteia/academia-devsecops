import { Routes } from '@angular/router';
import { PainelComponent } from './pages/painel.component';
import { FormacaoComponent } from './pages/formacao.component';
import { AulaComponent } from './pages/aula.component';
import { LabsComponent } from './pages/labs.component';
import { TestesComponent } from './pages/testes.component';
import { ProjetosComponent } from './pages/projetos.component';
import { BibliotecaComponent } from './pages/biblioteca.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'painel' },
  { path: 'painel', component: PainelComponent },
  { path: 'formacao', component: FormacaoComponent },
  { path: 'aula/:id', component: AulaComponent },
  { path: 'laboratorios', component: LabsComponent },
  { path: 'testes', component: TestesComponent },
  { path: 'projetos', component: ProjetosComponent },
  { path: 'biblioteca', component: BibliotecaComponent },
  { path: '**', redirectTo: 'painel' }
];
