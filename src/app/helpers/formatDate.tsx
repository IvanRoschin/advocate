type FormatDateOptions = { withTime?: boolean };

export const formatDate = (
  dateStr?: string | Date,
  { withTime = true }: FormatDateOptions = {}
) => {
  if (!dateStr) return 'Невідома дата';
  return new Date(dateStr).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    // Без явного поясу сервер (UTC) і браузер дають різний текст — React #418.
    // Саме Kiev: назву Europe/Kyiv старіші браузери не знають і кидають помилку.
    timeZone: 'Europe/Kiev',
  });
};
