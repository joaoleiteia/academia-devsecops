import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { StateService } from './state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
<header class="top">
  <a class="logo" routerLink="/painel"><i><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="#8fd3ff"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="#0a2540" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></i>Academia DevSecOps</a>
  <nav id="nav" aria-label="Navegação principal">
    @for (n of nav; track n.path) {
      <a [routerLink]="'/' + n.path" [class.on]="active(n.path)">
        <svg class="nico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="n.d"/></svg>
        <span class="lf">{{ n.label }}</span><span class="ls">{{ n.short }}</span>
      </a>
    }
  </nav>
  <span class="sync">{{ st.sync }}</span>
</header>
<main id="main">
  @if (st.error) {
    <div class="wrap"><div class="panel"><h1>Sem ligação</h1><p>{{ st.error }}</p></div></div>
  } @else {
    <router-outlet />
  }
</main>
<div class="toast" [class.show]="!!st.toastMsg" role="status">{{ st.toastMsg }}</div>
`
})
export class AppComponent {
  nav = [
    { path: 'painel', label: 'A minha aprendizagem', short: 'Início', d: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z' },
    { path: 'formacao', label: 'Curso', short: 'Curso', d: 'M4 5h7a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7z' },
    { path: 'laboratorios', label: 'Laboratórios', short: 'Labs', d: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3' },
    { path: 'testes', label: 'Testes', short: 'Testes', d: 'M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 12l3 3 5-6' },
    { path: 'projetos', label: 'Projetos', short: 'Projetos', d: 'M3 7h18v12a1 1 0 01-1 1H4a1 1 0 01-1-1zM8 7V5a1 1 0 011-1h6a1 1 0 011 1v2' },
    { path: 'biblioteca', label: 'Biblioteca', short: 'Biblioteca', d: 'M5 4h4v16H5zM10 4h4v16h-4zM15.5 4.5l3.8-1 3.7 15.5-3.8 1z' }
  ];

  constructor(public st: StateService, private router: Router) {
    // Tabelas empilhadas em mobile: copia o cabeçalho para cada célula (data-l)
    new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>('.stack td:not([data-l])').forEach(c => {
        let i = 0;
        let p = c.previousElementSibling as HTMLTableCellElement | null;
        while (p) { i += p.colSpan; p = p.previousElementSibling as HTMLTableCellElement | null; }
        const table = c.closest('table') as HTMLTableElement;
        c.dataset['l'] = table.rows[0]?.cells[i]?.textContent || '';
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  active(path: string): boolean {
    const url = this.router.url;
    if (path === 'formacao') return url.startsWith('/formacao') || url.startsWith('/aula');
    return url.startsWith('/' + path);
  }
}
