import { format, nextDay, setHours, setMinutes, setSeconds } from 'date-fns';
import type { CalendarConfig } from './types';

function getNextOccurrence(dayOfWeek: number, hour: number): Date {
  const now = new Date();
  const target = nextDay(now, dayOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6);
  return setSeconds(setMinutes(setHours(target, hour), 0), 0);
}

function formatICSDate(date: Date): string {
  return format(date, "yyyyMMdd'T'HHmmss");
}

export function generateICS(config: CalendarConfig, mowMinutes: number): string {
  const start = getNextOccurrence(config.preferredDay, config.preferredHour);
  const end = new Date(start.getTime() + mowMinutes * 60 * 1000);
  const interval = config.frequency === 'biweekly' ? 2 : 1;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CanIMow//canimow.com//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `DTSTART:${formatICSDate(start)}`,
    `DTEND:${formatICSDate(end)}`,
    `RRULE:FREQ=WEEKLY;INTERVAL=${interval}`,
    'SUMMARY:Mow Your Lawn',
    'DESCRIPTION:Scheduled lawn mowing. Check https://canimow.com for real-time weather conditions before heading out.',
    `UID:${Date.now()}@canimow.com`,
    'STATUS:CONFIRMED',
    `DURATION:PT${mowMinutes}M`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Time to mow in 30 minutes! Check canimow.com for conditions.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function generateGoogleCalendarURL(config: CalendarConfig, mowMinutes: number): string {
  const start = getNextOccurrence(config.preferredDay, config.preferredHour);
  const end = new Date(start.getTime() + mowMinutes * 60 * 1000);
  const interval = config.frequency === 'biweekly' ? 2 : 1;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Mow Your Lawn',
    dates: `${formatICSDate(start)}/${formatICSDate(end)}`,
    recur: `RRULE:FREQ=WEEKLY;INTERVAL=${interval}`,
    details: 'Scheduled lawn mowing. Check https://canimow.com for real-time weather conditions before heading out.',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadICS(config: CalendarConfig, mowMinutes: number) {
  const ics = generateICS(config, mowMinutes);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mow-schedule.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
