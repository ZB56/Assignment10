// Expense dates come from `new Date('YYYY-MM-DD')`, which JavaScript reads as
// midnight UTC. The original code formatted them with the local-time getters,
// so in US time zones every date showed one day early (2026-12-05 became
// 2026-12-4), and every Update moved it back another day. Formatting in UTC
// shows the date that was entered and keeps the edit form stable.
export function getFormattedDate(date) {
  return date.toISOString().slice(0, 10);
}

export function getDateMinusDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);
}
