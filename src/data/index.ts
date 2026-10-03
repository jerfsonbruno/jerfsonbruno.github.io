import pubs from './publications.yaml';
import teaching from './teaching.yaml';
import type { Pub, Talk, Committee } from './types';

export const publications: Pub[] = pubs as Pub[];
export const talks: Talk[] = (teaching as { talks: Talk[] }).talks;
export const committees: Committee[] = (teaching as { committees: Committee[] }).committees;
