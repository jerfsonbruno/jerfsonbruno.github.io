export interface Pub {
  type: 'article' | 'accepted' | 'chapter' | 'full-paper' | 'abstract' | 'ip';
  year: number; authors: string[]; title: string; venue: string;
  details?: string; doi?: string; pdf?: string;
}
export interface Talk {
  title: string; event: string; city: string; year: number;
  kind: 'oral' | 'poster' | 'keynote' | 'course';
}
export interface Committee { course: string; institution: string; year: number; title: string }
