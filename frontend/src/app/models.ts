export interface Module { id: number; t: string; d: string; ls: string[]; p?: number; pweek?: Date; }
export interface Project { id: number; t: string; after: number; d: string; req: string[]; }
export interface Curriculum { start: string; modules: Module[]; projects: Project[]; }
export interface LessonRef { id: string; m: number; i: number; t: string; date: Date; }
export interface Video { t: string; lang: string; dur: string; u: string; why: string; }
export interface LibGroup { group: string; links: { name: string; url: string }[]; }
export interface LabStep { t: string; c: string; e: string; v?: string; }
export interface Lesson {
  intro: string; theory: string; summary: string;
  slides: { k: string; t: string; b: string }[];
  lab: { obj: string; pre: string; tools: string; env: string; steps: LabStep[]; expected: string; issues: string[][] };
  ex: { id: string; lvl: string; q: string; sol: string }[];
  quiz: { q: string; o: string[]; a: number; x: string; tag: string }[];
}
export interface QuizAttempt { date: number; score: number; wrong: string[]; }
export interface State {
  v: number;
  units: Record<string, Record<string, number>>;
  vids: Record<string, boolean>;
  done: Record<string, number>;
  quiz: Record<string, QuizAttempt[]>;
  slide: Record<string, number>;
  labs: Record<string, Record<number, boolean>>;
  ex: Record<string, string>;
  projects: Record<string, { status?: string; notes?: string }>;
  tab: Record<string, string>;
  last: string;
  days: string[];
}
export const blank = (): State => ({ v: 1, units: {}, vids: {}, done: {}, quiz: {}, slide: {}, labs: {}, ex: {}, projects: {}, tab: {}, last: 'painel', days: [] });

/** [chave, título, minutos] */
export const UNITS: [string, string, number][] = [
  ['intro', 'Introdução', 10], ['teoria', 'Teoria', 40], ['slides', 'Slides', 20], ['lab', 'Laboratório', 60],
  ['ex', 'Exercícios', 30], ['teste', 'Avaliação', 15], ['resumo', 'Resumo', 10]
];
export const LMIN = UNITS.reduce((a, u) => a + u[2], 0);
export const GOALS = [
  'Compreender a arquitetura DevSecOps', 'Conceber pipelines CI/CD seguras',
  'Implementar controlos de segurança no ciclo de desenvolvimento', 'Identificar e corrigir vulnerabilidades',
  'Automatizar testes de segurança (SAST, DAST, SCA)', 'Proteger código, dependências, containers e infraestrutura',
  'Implementar security gates', 'Implementar supply chain security (SBOM, SLSA, Sigstore)',
  'Criar processos de auditoria e monitorização', 'Construir uma pipeline DevSecOps completa, do commit ao deployment'
];
