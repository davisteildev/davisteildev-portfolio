/* Contratos entre dados, aplicativos e sistema. Só para a checagem de tipos
   (npm run typecheck): o navegador nunca carrega este arquivo. */

export type AppId = 'readme' | 'mapa' | 'projetos' | 'riseup' | 'sobre' | 'competencias' | 'curriculo'
  | 'terminal' | 'contato' | 'laboratorio' | 'lixeira' | 'sistema' | 'recrutador';

export type Language = 'pt' | 'en';

export type Tone = 'cobalt' | 'ipe' | 'terra' | 'mata' | 'ceu' | 'grafite';

/* ---- Dados ---- */

export interface Cover {
  src: string;
  width: number;
  height: number;
  alt: string;
  note?: string;
}

/* Resumo no topo do estudo de caso (js/apps/brief.js). */
export interface Brief {
  what: string;
  /* O que o Davi fez, e com quem. */
  role: string;
  stack: string;
  result: string;
  limit: string;
}

export interface CaseStudy {
  /* Sem ele, o topo mostra a descrição do projeto. */
  brief?: Brief;
  problem: string;
  features: string[];
  decisions: { title: string; text: string }[];
  /* Só números medidos, com o contexto que os explica. */
  metrics?: { value: string; label: string }[];
  /* O que o projeto não faz ou não provou. */
  limits?: string[];
}

/* Uma caixa do diagrama, em unidades do desenho (js/apps/project-cover.js). */
export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  title: string;
  detail?: string;
  /* destaque: a parte que a legenda explica. opcional: contorno tracejado. */
  kind?: 'destaque' | 'opcional';
}

/* Uma seta de uma caixa a outra. O terceiro item a deixa tracejada. */
export type DiagramEdge = [from: string, to: string, dashed?: 'tracejada'];

export interface DiagramView { nodes: DiagramNode[]; edges: DiagramEdge[] }

export interface Diagram {
  /* Descreve o fluxo inteiro para quem usa leitor de tela. */
  label: string;
  /* O que o destaque quer dizer. */
  legend: string;
  full: DiagramView;
  /* Para espaços pequenos: menos caixas, letra ainda legível. */
  mini: DiagramView;
}

/* Uma prova curta na área de trabalho, sempre com o lugar onde conferir. */
export interface Proof {
  value: string;
  label: string;
  open?: AppId;
  project?: string;
  href?: string;
}

export type DomainId = 'backend' | 'frontend' | 'qualidade' | 'impacto';

/* Uma área de atuação, no Mapa e no Laboratório. */
export interface Domain {
  id: DomainId;
  title: string;
  icon: string;
  tone: Tone;
  summary: string;
  skills: string[]; // nomes que existem em data/profile.js
}

/* Protótipo, iniciativa ou ideia que não é um projeto principal. */
export interface LabItem {
  id: string;
  title: string;
  kind: 'prototipo' | 'iniciativa' | 'ideia';
  status: 'concluido' | 'pausado' | 'substituido' | 'ideia';
  period: string;
  domains: DomainId[];
  goal: string;
  /* O que foi construído. Só uma ideia pode não ter. */
  built?: string;
  skills: string[];
  result?: string;
  /* Obrigatório em pausado e substituido, e só neles. */
  stoppedBecause?: string;
  /* Como o que foi aprendido serve a problemas reais. */
  application: string;
  links?: { demo?: string; repo?: string };
  /* Versão pública deste repositório em que o item pode ser visto. */
  commit?: string;
}

export interface Experience {
  title: string;
  period: string;
  desc: string;
  domains: DomainId[];
}

export interface Project {
  id: string; // também é o endereço: #projetos/<id>
  title: string;
  shortTitle: string;
  kind: 'equipe' | 'individual';
  status: string;
  period: string;
  domains: DomainId[];
  summary: string;
  tags: string[];
  links: { demo?: string; repo?: string; page?: string };
  /* Aplicativo próprio do estudo de caso; sem ele, o caso abre em Projetos. */
  app?: AppId;
  cover?: Cover;
  /* Sem captura: o diagrama da arquitetura ou, na falta dele, as etapas em ordem. */
  diagram?: Diagram;
  scheme?: string[];
  /* Uma frase para o cartão da área de trabalho. Quem tem, aparece lá. */
  highlight?: string;
  study?: CaseStudy;
}

export interface SkillGroup {
  group: string;
  items: { name: string; note?: string }[];
}

/* Uma parada do tour. */
export interface TourStep {
  app: AppId;
  /* A tela interna, como em #projetos/testbot. */
  param?: string;
  title: string;
  text: string;
  /* Oferece o currículo e o mapa. */
  last?: boolean;
}

export interface Theme {
  id: string;
  label: string;
}

/* ---- Janelas ---- */

export interface Rect { left: number; top: number; width: number; height: number }
export interface Area { width: number; height: number }
export type SnapZone = 'left' | 'right' | 'max';

export interface WindowState { id: AppId; minimized: boolean }

export interface DesktopState {
  compact: boolean;
  focusedId: AppId | null;
  desktopCovered: boolean;
  windows: WindowState[];
}

export interface Layout {
  rects: Partial<Record<AppId, Rect>>;
  open: { id: AppId; minimized: boolean; maximized: boolean }[];
}

/* ---- Aplicativos ---- */

/* O que um aplicativo pode pedir ao sistema. */
export interface System {
  openApp(id: AppId, param?: string): void;
  closeApp(id: AppId): void;
  openProject(id: string): void;
  goUp(id: AppId): void;
  copyEmail(): Promise<void>;
  celebrate(): void;
  startTour(): void;
  setTheme(id: string): void;
  setLanguage(language: string): void;
  resetLayout(): void;
  /* Dá uma volta nos azulejos do papel de parede. */
  shuffleWallpaper(): void;
  /* O papel de parede responde ao clique e ao cursor. Nasce desligado. */
  isWallpaperLive(): boolean;
  setWallpaperLive(on: boolean): void;
  /* Sequência de inicialização: fecha tudo e volta à tela inicial. */
  reboot(): void;
  /* Quantos aplicativos o DaviOS tem. */
  countApps(): number;
  /* O índice é baixado no primeiro uso; null quando ele não chega. */
  search(text: string): Promise<SearchEntry[] | null>;
  openLightbox(src: string, title: string, description: string): void;
}

/* O que a interface precisa saber antes de abrir. O conteúdo vem de load(). */
export interface App {
  id: AppId;
  hash: string;
  /* Outro endereço que abre o mesmo aplicativo. */
  alias?: string;
  icon: string;
  tone: Tone;
  title: string;
  shortTitle: string;
  /* Uma linha para a busca e o Menu Iniciar. */
  description: string;
  keywords?: string;
  desktopIcon?: string;
  pinned?: boolean;
  width: number;
  height: number;
  flush?: boolean;
  startMaximized?: boolean;
  position?(areaWidth: number, areaHeight: number, width: number, height: number): { left: number; top: number };
  load(): Promise<{ default: AppModule }>;
}

/* O conteúdo de um aplicativo, no arquivo dele. */
export interface AppModule {
  /* kept é o que keep() devolveu antes de montar de novo. */
  render(container: HTMLElement, system: System, kept?: string): void | AppView;
}

export interface AppView {
  /* Mostra uma tela interna. */
  show?(param: string): void;
  /* Uma escolha de quem visita que deve sobreviver à troca de idioma. */
  keep?(): string;
  /* A janela recebeu o foco: leva-o ao controle principal. */
  focus?(context: { compact: boolean }): void;
}

export interface Route { app: App; param: string }

/* ---- Busca ---- */

export interface SearchEntry {
  group: string;
  label: string;
  detail: string;
  keywords?: string;
  /* Os mesmos textos no outro idioma: contam menos que os que estão à mostra. */
  alt?: string;
  icon: string;
  tone: Tone;
  run(): void;
}
