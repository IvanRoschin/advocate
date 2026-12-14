/**
 * Людський вигляд телефону з tel:-посилання або «сирого» номера.
 * tel:+380951983729 → +380 95 198 37 29. Інші формати повертає як є (без tel:).
 */
export const formatPhone = (value: string): string => {
  const raw = value.replace(/^tel:/, '').trim();
  const digits = raw.replace(/\D/g, '');

  const ua = digits.match(/^380(\d{2})(\d{3})(\d{2})(\d{2})$/);
  if (ua) return `+380 ${ua[1]} ${ua[2]} ${ua[3]} ${ua[4]}`;

  return raw;
};

/**
 * Приводить український номер до E.164 (+380XXXXXXXXX).
 * Поле форми має префікс «+380», і клієнти часто дописують номер з нулем
 * (+3800951983729) або вводять 0951983729 / 380951983729. Інші номери
 * (іноземні) повертаються без змін.
 */
export const normalizePhone = (value: string): string => {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, '');

  let local: string | null = null;
  if (/^3800\d{9}$/.test(digits)) local = digits.slice(4);
  else if (/^380\d{9}$/.test(digits)) local = digits.slice(3);
  else if (/^0\d{9}$/.test(digits)) local = digits.slice(1);

  return local ? `+380${local}` : raw;
};
