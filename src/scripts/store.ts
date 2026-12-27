import { emptyProgress, parseProgress, type Progress } from '../utils/progress.ts';

const KEY = 'asa:progress';
/** Used when the browser blocks storage, so the page still works until it is closed. */
let memory = emptyProgress();

export function loadProgress(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY)) ?? memory;
  } catch {
    return memory;
  }
}
export function saveProgress(progress: Progress): void {
  memory = progress;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Kept in memory only.
  }
}
