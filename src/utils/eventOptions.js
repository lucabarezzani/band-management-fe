export const EVENT_TYPES = {
  CONCERT: { label: 'Concerto', bg: 'primary' },
  REHEARSAL: { label: 'Prova', bg: 'secondary' },
  SERVICE: { label: 'Servizio', bg: 'success' },
};

export const UNIFORMS = {
  CAMICIA_E_CRAVATTA: 'Camicia e cravatta',
  COMPLETA: 'Completa',
  COMPLETA_E_CAPPELLO: 'Completa e cappello',
  DONNA_LIBERA: 'Donna libera',
};
export const SIAE_STATUSES = { DA_RICHIEDERE: 'Da richiedere', RICHIESTA: 'Richiesta', OTTENUTA: 'Ottenuta' };
export const SECTIONS = { LEGNI: 'Legni', OTTONI: 'Ottoni', PERCUSSIONI: 'Percussioni' };
export const SERVICE_TYPES = { PROCESSIONE: 'Processione', SFILATA: 'Sfilata', CERIMONIA: 'Cerimonia' };
export const SERVICE_STATUSES = { IN_ATTESA: 'In attesa', CONFERMATO: 'Confermato', ANNULLATO: 'Annullato' };

export const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const toInstant = (local) => (local ? new Date(local).toISOString() : null);
export const toMmSs = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;