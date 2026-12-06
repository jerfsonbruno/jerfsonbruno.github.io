import { getCollection, type CollectionEntry } from 'astro:content';
import type { Course } from '../data/types';

export type Lesson = CollectionEntry<'aulas'> & { course: string; slug: string };

/** Lessons of one course (folder src/content/cursos/<course>/), drafts removed, in lesson order. */
export async function getLessons(course: string): Promise<Lesson[]> {
  return (await getCollection('aulas'))
    .filter((e) => e.id.startsWith(`${course}/`) && !e.data.draft)
    .map((e) => ({ ...e, course, slug: e.id.slice(course.length + 1) }))
    .sort((a, b) => a.data.lesson - b.data.lesson);
}

export function listById(course: Course, id?: string) {
  return id ? course.lists.find((l) => l.id === id) : undefined;
}

/** ISO date (YYYY-MM-DD) as a UTC Date, so formatting never shifts the day. */
export const isoDate = (d: string) => new Date(`${d}T00:00:00Z`);

export { lessonPlan, type PlanItem } from './plan';
