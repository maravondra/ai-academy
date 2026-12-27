/** Czech plural forms: 1 lekce, 2-4 lekce, 5+ lekcí. */
export function plural(count: number, one: string, few: string, many: string): string {
  const form = count === 1 ? one : count >= 2 && count <= 4 ? few : many;
  return `${count} ${form}`;
}
export const lessonsText = (count: number) => plural(count, 'lekce', 'lekce', 'lekcí');
export const modulesText = (count: number) => plural(count, 'modul', 'moduly', 'modulů');

export function minutesText(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours && `${hours} h`, (minutes || !hours) && `${minutes} min`].filter(Boolean).join(' ');
}

export const difficultyText = { beginner: 'Začátečník', intermediate: 'Středně pokročilý', advanced: 'Pokročilý' };

export function dateText(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day}. ${month}. ${year}`;
}
