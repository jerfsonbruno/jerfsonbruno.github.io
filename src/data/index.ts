import pubs from './publications.yaml';
import teaching from './teaching.yaml';
import type { Pub, Talk, Committee } from './types';

export const publications: Pub[] = pubs as Pub[];
export const talks: Talk[] = (teaching as { talks: Talk[] }).talks;
export const committees: Committee[] = (teaching as { committees: Committee[] }).committees;
import projectsRaw from './projects.yaml';
import workRaw from './work.yaml';
import awardsRaw from './awards.yaml';
import educationRaw from './education.yaml';
import serviceRaw from './service.yaml';
import openalexRaw from './openalex.json';
import type { OpenAlexInfo, Project, Position, Education, Award, WorkEntry, Service, Book, Group } from './types';
import bookRaw from './book.yaml';
import groupsRaw from './groups.yaml';

export const projects: Project[] = projectsRaw as Project[];
export const positions: Position[] = (teaching as { positions: Position[] }).positions;
export const work: WorkEntry[] = workRaw as WorkEntry[];
export const awards: Award[] = awardsRaw as Award[];
export const education: Education[] = educationRaw as Education[];
export const service: Service[] = serviceRaw as Service[];
export const book: Book = bookRaw as Book;
import journalsRaw from './journals.yaml';
import type { Journal } from './types';
export const journals: Journal[] = journalsRaw as Journal[];
export const groups: Group[] = (groupsRaw ?? []) as Group[];
export const openalex: Record<string, OpenAlexInfo> = openalexRaw as Record<string, OpenAlexInfo>;
