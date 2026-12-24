import { email } from './content.js'

export function rigaNow(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Riga',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now)
}

export function prepare(t, { date, time, name, guests }) {
  const body = [
    t.hello,
    '',
    t.request,
    '',
    t.date + ': ' + date,
    t.time + ': ' + time,
    t.people + ': ' + guests,
    '',
    name.trim(),
  ].join('\n')
  return {
    body,
    url:
      'mailto:' +
      email +
      '?subject=' +
      encodeURIComponent(t.subject + ' · ' + date) +
      '&body=' +
      encodeURIComponent(body),
  }
}
