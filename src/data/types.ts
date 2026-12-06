export interface Pub {
  type: 'article' | 'accepted' | 'chapter' | 'full-paper' | 'abstract' | 'ip';
  year: number; authors: string[]; title: string; venue: string;
  details?: string; doi?: string; issn?: string; pdf?: string;
  /** ISO YYYY, YYYY-MM or YYYY-MM-DD; orders items within a year (newest first). */
  date?: string;
  /** Research lines this work belongs to (see the Research page). */
  topics?: ('influence' | 'visualization' | 'spatial' | 'geostatistics' | 'shape' | 'functional')[];
}
export interface Talk {
  title: string; event: string; city: string; year: number;
  kind: 'oral' | 'poster' | 'keynote' | 'course';
}
export interface TaughtTerm {
  term: string; institution: string; note?: L10n;
  courses: { name: string; code?: string; program?: string }[];
}
export interface Supervision {
  kind: L10n; year: number; title: string | L10n; student?: string; program?: string; institution: string;
}
export interface Committee { course: string; institution: string; year: number; title: string }

import type { Locale } from '../i18n';
export type L10n = Record<Locale, string>;
export interface Project {
  title: L10n; institution: string; period: string; funding?: string; role: L10n;
  status: 'ongoing' | 'finished'; startYear: number; coordinator?: string; support: L10n;
  students?: { undergrad?: number; masters?: number; phd?: number };
  team?: string[]; showTeam?: boolean;
}
export interface Group { name: L10n; institution: string; role: L10n; url?: string; leader?: string }
export interface Position { institution: string; role: L10n; period: string; place: string; note?: L10n }
export interface Education { institution: string; degree: L10n; period: string; place: string; thesis?: L10n; note?: L10n }
export interface Award { title: L10n; org: string; year: number; note?: L10n }
export interface WorkEntry { org: string; role: L10n; place: string; period: string; description: L10n }
export interface Service { role: L10n; org: string; period: string; note?: L10n }
export interface Book { visible?: boolean; title: L10n; subtitle: L10n; totalChapters: number; newsletter: { enabled: boolean; action: string } }

export interface Sjr { value: number; quartile: 'Q1' | 'Q2' | 'Q3' | 'Q4'; year: number; url: string }
export interface Qualis { value: string; quadrennium: string; source: string }
export interface Jcr { value: number; year: number; source: string }
export interface Journal { id: string; title: string; short?: string; hue?: number; issns: string[]; sjr?: Sjr; qualis?: Qualis; jcr?: Jcr }

export interface OpenAlexInfo {
  fetchedAt: string;
  openalexId?: string;
  abstract?: string;
  keywords?: string[];
  topics?: string[];
  citedBy?: number;
  oa?: { isOa: boolean; status?: string; url?: string };
  publisher?: string;
  publicationDate?: string;
  biblio?: { volume?: string; issue?: string; firstPage?: string; lastPage?: string };
}

export interface CourseList { id: string; title: string; file: string }
export interface CourseTerm {
  term: string; example?: boolean; schedule?: string; room?: string;
  assessments?: { name: string; date: string }[]; notices?: string[];
}
export interface Course {
  id: string; title: string; institution: string; program: string; hours?: number;
  summary: string; syllabus: string[]; bibliography: string[];
  lists: CourseList[]; current?: CourseTerm; draft?: boolean;
  /** Syllabus and bibliography not yet checked against the official teaching plan. */
  provisional?: boolean;
  /** Card image (e.g. /cursos/<id>/capa.svg); a generated cover is used when absent. */
  cover?: string;
  /** Planned number of lessons; empty slots show as "under construction". */
  lessons?: number;
  /** Course page still being built. */
  building?: boolean;
}

export interface Training { title: string; event: string; year: number; hours?: number }
