// Seed data for the prototype: two weeks of Nana's history, as if it came from the OASIS server.
// Dates are computed from "today" (Korea time), so the demo always looks current.
// Edit the numbers here to change what 오아 knows.

const DAYS = 14;

// Oldest → newest (the last value is today). Units: % for oiliness/hydration, 0–100 index for scalp heat.
const OILINESS  = [68, 70, 72, 71, 74, 76, 75, 78, 79, 77, 80, 81, 83, 82];
const HYDRATION = [74, 73, 75, 72, 73, 74, 72, 73, 71, 72, 70, 66, 64, 65];   // drops in the last 3 days (heating on)
const HEAT      = [48, 52, 61, 63, 60, 64, 66, 62, 65, 67, 63, 66, 68, 64];   // stays high for about 2 weeks
const SLEEP_H   = [7.1, 6.8, 6.5, 7.0, 6.2, 7.4, 7.8, 6.0, 5.4, 5.1, 5.6, 4.9, 5.3, 5.0];

// Rest sessions (days ago, mode, minutes done / planned, how it ended)
const SESSIONS = [
  [13, 'Deep Care', 80, 80, 'completed, felt "really relaxed"'],
  [10, 'After shower', 30, 30, 'completed'],
  [7,  'Deep Care', 80, 80, 'completed, late evening'],
  [5,  'Before siesta', 12, 20, 'stopped early — a call came in'],
  [2,  'Energizing & alert', 15, 15, 'completed in the morning'],
];

// Upcoming evenings (days from today → when the day's schedule ends)
const EVENINGS = [
  [0, 'meetings until 22:30'],
  [1, 'team dinner, home around 23:00'],
  [2, 'free from 19:00'],
  [3, 'until 20:30'],
  [4, 'free'],
];

// What 오아 has learned on its own from Nana's behaviour (the "grows" layer)
const LEARNED = [
  'After 23:00 Nana answers in a few words — keep late-night replies to one sentence.',
  'Nana engages more with everyday comparisons than with raw numbers.',
  'On Sunday nights Nana usually picks Deep Care.',
  'Nana did not answer 3 of 3 check-ins sent on Monday mornings — do not start conversations then.',
];

const ENVIRONMENT = 'Home heating turned on 3 days ago; indoor humidity has been around 30% since then (was about 45%).';

/* ---------- format ---------- */
const kstDay = offset => {
  const d = new Date(Date.now() + offset * 86400000);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', weekday: 'short', month: 'short', day: 'numeric' }).format(d);
};
const avg = (a, from, to) => Math.round(a.slice(from, to).reduce((s, v) => s + v, 0) / (to - from) * 10) / 10;

export function seedContext() {
  const rows = OILINESS.map((_, i) => {
    const offset = i - (DAYS - 1);
    return `${kstDay(offset)}: oiliness ${OILINESS[i]}%, hydration ${HYDRATION[i]}%, scalp heat ${HEAT[i]}, sleep ${SLEEP_H[i]}h`;
  });
  return [
    'Nana\'s history (from the OASIS server; the only history you may use)',
    `Profile: Nana, 30s, office worker. Fine, slightly wavy hair. Concerns: oily roots, worried about thinning. Using OASIS for 6 weeks.`,
    `Daily scalp log, last ${DAYS} days (oldest first; scalp heat 0–100, above 60 is elevated):`,
    ...rows.map(r => `- ${r}`),
    `Averages: hydration ${avg(HYDRATION, 0, 11)}% before the last 3 days vs ${avg(HYDRATION, 11, 14)}% in the last 3 days. Sleep ${avg(SLEEP_H, 0, 7)}h last week vs ${avg(SLEEP_H, 7, 14)}h this week.`,
    `Environment: ${ENVIRONMENT}`,
    'Rest sessions:',
    ...SESSIONS.map(([ago, mode, done, plan, note]) => `- ${kstDay(-ago)}: ${mode}, ${done}/${plan} min, ${note}`),
    'Schedule for the coming evenings:',
    ...EVENINGS.map(([d, s]) => `- ${kstDay(d)}${d === 0 ? ' (today)' : ''}: ${s}`),
    'What you (오아) have learned about Nana by yourself — apply quietly, never recite this list:',
    ...LEARNED.map(l => `- ${l}`),
  ].join('\n');
}
