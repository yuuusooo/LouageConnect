/** « 2026-11-02 » → « lundi 2 novembre 2026 » (long) ou « 2 nov. 2026 » (court). */
export function formatDate(iso: string, long = false): string {
  const d = new Date(iso + 'T00:00:00');
  return long
    ? d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** « 16:30 » → « 16 h 30 » ; « 17:00 » → « 17 h ». */
export function formatHeure(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return m === '00' ? `${+h} h` : `${+h} h ${m}`;
}

export function formatPassagers(n: number): string {
  return `${n} passager${n > 1 ? 's' : ''}`;
}

export function formatPlaces(n: number): string {
  return `${n} place${n > 1 ? 's' : ''} disponible${n > 1 ? 's' : ''}`;
}
