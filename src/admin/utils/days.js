// Dates typed in admin forms are plain YYYY-MM-DD days.
export const formatDay = (day) =>
  new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// Same rule as the website: a day is over at midnight in India.
export const isPast = (day) => Date.now() > Date.parse(`${day}T23:59:59.999+05:30`);
