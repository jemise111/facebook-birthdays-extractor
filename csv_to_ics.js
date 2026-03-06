const fs = require('fs');
const path = require('path');

const csv = fs.readFileSync(path.join(__dirname, 'birthdays.csv'), 'utf8');
const lines = csv.trim().split('\n').slice(1); // skip header

const today = new Date();
const currentMonth = today.getMonth() + 1; // 1-indexed
const currentDay = today.getDate();

const monthMap = {
  January: 1, February: 2, March: 3, April: 4,
  May: 5, June: 6, July: 7, August: 8,
  September: 9, October: 10, November: 11, December: 12,
};

const pad = (n) => String(n).padStart(2, '0');

const events = lines.map(line => {
  // Parse CSV row: "Name","Month","Day"
  const match = line.match(/^"(.+)","(.+)","(\d+)"$/);
  if (!match) return null;

  const [, name, monthName, dayStr] = match;
  const month = monthMap[monthName];
  const day = parseInt(dayStr, 10);
  if (!month || !day) return null;

  // Use current year, unless the birthday has already passed this year
  const alreadyPassed = month < currentMonth || (month === currentMonth && day < currentDay);
  const year = alreadyPassed ? today.getFullYear() + 1 : today.getFullYear();

  const dateStr = `${year}${pad(month)}${pad(day)}`;
  const nextDay = new Date(year, month - 1, day + 1);
  const endDateStr = `${nextDay.getFullYear()}${pad(nextDay.getMonth() + 1)}${pad(nextDay.getDate())}`;

  const uid = `${dateStr}-${name.replace(/\s+/g, '-').toLowerCase()}@facebook-birthdays`;

  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${dateStr}`,
    `DTEND;VALUE=DATE:${endDateStr}`,
    `RRULE:FREQ=YEARLY`,
    `SUMMARY:${name}'s Birthday`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ].join('\r\n');
}).filter(Boolean);

const ics = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'X-WR-CALNAME:Birthdays',
  ...events,
  'END:VCALENDAR',
].join('\r\n');

fs.writeFileSync(path.join(__dirname, 'birthdays.ics'), ics, 'utf8');
console.log(`Done! Wrote ${events.length} birthday events to birthdays.ics`);
