export interface Pub {
  type: 'article' | 'accepted' | 'chapter' | 'full-paper' | 'abstract' | 'ip';
  year: number; authors: string[]; title: string; venue: string;
  details?: string; doi?: string; issn?: string; pdf?: string;
}
export interface Talk {
  title: string; event: string; city: string; year: number;
  kind: 'oral' | 'poster' | 'keynote' | 'course';
}
export interface Committee { course: string; institution: string; year: number; title: string }

import type { Locale } from '../i18n';
export type L10n = Record<Locale, string>;
export interface Project { title: L10n; institution: string; period: string; funding?: string; role: L10n }
export interface Position { institution: string; role: L10n; period: string; place: string; note?: L10n }
export interface Education { institution: string; degree: L10n; period: string; place: string; thesis?: string; note?: L10n }
export interface Award { title: L10n; org: string; year: number; note?: L10n }
export interface WorkEntry { org: string; role: L10n; place: string; period: string; description: L10n }
export interface Service { role: L10n; org: string; period: string; note?: L10n }
export interface Book { title: L10n; subtitle: L10n; totalChapters: number; newsletter: { enabled: boolean; action: string } }

export interface Sjr { value: number; quartile: 'Q1' | 'Q2' | 'Q3' | 'Q4'; year: number; url: string }
export interface Qualis { value: string; quadrennium: string; source: string }
export interface Jcr { value: number; year: number; source: string }
export interface Journal { id: string; title: string; issns: string[]; sjr?: Sjr; qualis?: Qualis; jcr?: Jcr }
