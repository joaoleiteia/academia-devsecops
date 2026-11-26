import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Curriculum, LessonRef, Lesson, LibGroup, Module, Project, State, Video, UNITS, LMIN, blank } from './models';

const LS_KEY = 'dso-academia';

@Injectable({ providedIn: 'root' })
export class StateService {
  S: State = blank();
  sync = 'A ligar…';
  error = '';
  toastMsg = '';
  modules: Module[] = [];
  projects: Project[] = [];
  videos: Record<string, Video> = {};
  library: LibGroup[] = [];
  lessonIds = new Set<string>();
  ALL: LessonRef[] = [];

  private lessons = new Map<string, Lesson>();
  private online = false;
  private timer: any;
  private toastTimer: any;
  private saving = false;
  private again = false;

  constructor(private http: HttpClient) {}

  /* ---------- arranque ---------- */
  async init(): Promise<void> {
    try {
      const [cur, vids, lib, ids] = await Promise.all([
        firstValueFrom(this.http.get<Curriculum>('/api/curriculum')),
        firstValueFrom(this.http.get<Record<string, Video>>('/api/videos')),
        firstValueFrom(this.http.get<LibGroup[]>('/api/library')),
        firstValueFrom(this.http.get<string[]>('/api/lessons'))
      ]);
      this.modules = cur.modules;
      this.projects = cur.projects;
      this.videos = vids;
      this.library = lib;
      this.lessonIds = new Set(ids);
      this.buildCalendar(cur.start);
    } catch (e) {
      this.error = 'Não foi possível carregar o conteúdo do curso. Confirma que o servidor está a correr.';
      this.sync = 'Sem ligação ao servidor';
      return;
    }
    let local: State | null = null;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) { local = Object.assign(blank(), JSON.parse(raw)); this.S = local; }
    } catch { /* ignorar */ }
    try {
      const remote: any = await firstValueFrom(this.http.get<any>('/api/progress'));
      this.online = true;
      if (remote && remote.v) {
        this.S = Object.assign(blank(), remote);
        try { localStorage.setItem(LS_KEY, JSON.stringify(this.S)); } catch { /* ignorar */ }
      } else if (local && (Object.keys(local.done).length || Object.keys(local.quiz).length)) {
        void this.push();
      }
      this.sync = 'Progresso guardado no servidor';
    } catch {
      this.sync = 'Guardado só neste browser';
    }
  }

  private buildCalendar(start: string): void {
    const [y, mo, d] = start.split('-').map(Number);
    const base = new Date(y, mo - 1, d);
    let w = 0, slot = 0;
    const all: LessonRef[] = [];
    const add = (m: Module, i: number) => {
      const dt = new Date(base);
      dt.setDate(dt.getDate() + w * 7 + (slot ? 4 : 0));
      all.push({ id: m.id + '-' + i, m: m.id, i, t: m.ls[i], date: dt });
      if (slot) { slot = 0; w++; } else { slot = 1; }
    };
    for (const m of this.modules) {
      m.ls.forEach((_, i) => add(m, i));
      if (m.p) {
        if (slot) { slot = 0; w++; }
        m.pweek = new Date(base.getTime() + w * 7 * 864e5);
        w++;
      }
    }
    this.ALL = all;
  }

  /* ---------- persistência ---------- */
  save(): void {
    const d = new Date().toISOString().slice(0, 10);
    if (!this.S.days.includes(d)) this.S.days.push(d);
    try { localStorage.setItem(LS_KEY, JSON.stringify(this.S)); } catch { /* ignorar */ }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.push(), 800);
  }

  private async push(): Promise<void> {
    if (!this.online) return;
    if (this.saving) { this.again = true; return; }
    this.saving = true;
    try {
      await firstValueFrom(this.http.put('/api/progress', this.S));
      this.sync = 'Progresso guardado no servidor';
    } catch {
      this.sync = 'Não foi possível guardar no servidor; guardado neste browser';
    }
    this.saving = false;
    if (this.again) { this.again = false; void this.push(); }
  }

  restore(o: any): void {
    this.S = Object.assign(blank(), o);
    this.save();
  }

  toast(t: string): void {
    this.toastMsg = t;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toastMsg = ''), 2200);
  }

  async copy(text: string): Promise<void> {
    try { await navigator.clipboard.writeText(text); this.toast('Copiado'); }
    catch { this.toast('Seleciona o texto e copia manualmente'); }
  }

  /* ---------- aulas ---------- */
  hasLesson(id: string): boolean { return this.lessonIds.has(id); }

  async getLesson(id: string): Promise<Lesson | null> {
    if (this.lessons.has(id)) return this.lessons.get(id)!;
    if (!this.hasLesson(id)) return null;
    try {
      const l = await firstValueFrom(this.http.get<Lesson>('/api/lessons/' + id));
      this.lessons.set(id, l);
      return l;
    } catch { return null; }
  }

  async loadAllLessons(): Promise<{ ref: LessonRef; lesson: Lesson }[]> {
    const out: { ref: LessonRef; lesson: Lesson }[] = [];
    for (const ref of this.ALL) {
      if (!this.hasLesson(ref.id)) continue;
      const lesson = await this.getLesson(ref.id);
      if (lesson) out.push({ ref, lesson });
    }
    return out;
  }

  /* ---------- derivados ---------- */
  num(l: LessonRef): string { return l.m + '.' + (l.i + 1); }
  ref(id: string): LessonRef | undefined { return this.ALL.find(x => x.id === id); }
  curLesson(): LessonRef { return this.ALL.find(l => !this.S.done[l.id]) || this.ALL[this.ALL.length - 1]; }
  doneCount(): number { return this.ALL.filter(l => this.S.done[l.id]).length; }
  modDone(m: Module): number { return m.ls.filter((_, i) => this.S.done[m.id + '-' + i]).length; }
  uDone(id: string): number { return Object.keys(this.S.units[id] || {}).length; }
  unitSeen(id: string, k: string): boolean { return !!(this.S.units[id] || {})[k]; }
  lpct(id: string): number { return this.S.done[id] ? 100 : Math.round(this.uDone(id) / UNITS.length * 100); }
  best(id: string): number { return Math.max(-1, ...(this.S.quiz[id] || []).map(a => a.score)); }
  lessonsOf(m: number): LessonRef[] { return this.ALL.filter(x => x.m === m); }
  avgScore(): number | null {
    const att = Object.values(this.S.quiz).flat();
    return att.length ? Math.round(att.reduce((a, b) => a + b.score, 0) / att.length) : null;
  }
  glyph(x: LessonRef, curId: string): string {
    return this.S.done[x.id] ? 'ok' : x.id === curId ? 'run' : this.hasLesson(x.id) ? 'avail' : 'prep';
  }

  /* ---------- formatação ---------- */
  fmt(d: Date): string { return d.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' }); }
  fmtLong(d: Date): string { return d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }); }
  wd(d: Date): string { return d.toLocaleDateString('pt-PT', { weekday: 'short' }).replace('.', ''); }
  mo(d: Date): string { return d.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', ''); }
  hm(m: number): string { return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
  lessonMinutes = LMIN;
}
