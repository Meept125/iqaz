/** Returns YYYY-MM-DD for "now" in the given IANA timezone (falls back to UTC on bad tz). */
function todayInTz(timezone) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return fmt.format(new Date()); // en-CA formats as YYYY-MM-DD
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function daysBetween(dateStrA, dateStrB) {
  const a = new Date(dateStrA + 'T00:00:00Z').getTime();
  const b = new Date(dateStrB + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

module.exports = { todayInTz, daysBetween };
