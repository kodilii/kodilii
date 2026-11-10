import { catalog as lessonContent } from '../../shared/catalog.js';

export const PROGRESS_KEY = 'kodilii.progress.v1';

export function normalizeProgress(value) {
  const completed = [];
  if (Array.isArray(value?.completed)) {
    for (const id of Object.keys(lessonContent).map(Number).sort((a, b) => a - b)) {
      if (!value.completed.includes(id)) break;
      completed.push(id);
    }
  }
  return { completed };
}

export function completeLesson(progress, id) {
  const next = normalizeProgress(progress);
  if (!lessonContent[id] || next.completed.includes(id) || lessonStatus(next, id) === 'locked') return next;
  return normalizeProgress({ completed: [...next.completed, id] });
}

export function readProgress(storage) {
  try {
    return normalizeProgress(JSON.parse(storage.getItem(PROGRESS_KEY)));
  } catch {
    return { completed: [] };
  }
}

export function totalXp(progress) {
  return normalizeProgress(progress).completed.reduce((sum, id) => sum + lessonContent[id].xp, 0);
}

export function lessonStatus(progress, id) {
  if (progress.completed.includes(id)) return 'complete';
  return id === 1 || progress.completed.includes(id - 1) ? 'current' : 'locked';
}
