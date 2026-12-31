// New Year greeting. It appears and disappears on its own between these dates
// (visitor's local time). For another year, update the values below.
export const NEW_YEAR = {
  year: 2027,
  message: 'Wishing the entire GIT family a year of learning, innovation and success.',
  from: new Date(2026, 11, 31), // 31 Dec 2026 (months count from 0)
  until: new Date(2027, 1, 1), // hidden from 1 Feb 2027
};

export function isNewYearSeason(now = new Date()) {
  return now >= NEW_YEAR.from && now < NEW_YEAR.until;
}
