import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rigaNow, prepare } from '../src/reservation.js'
import { copy, email } from '../src/content.js'

test('Riga summer time and date rollover', () => {
  assert.equal(rigaNow(new Date('2026-07-12T21:15:00Z')), '2026-07-13 00:15')
})
test('Riga winter time and year rollover', () => {
  assert.equal(rigaNow(new Date('2026-12-31T22:01:00Z')), '2027-01-01 00:01')
})
for (const [lang, t] of Object.entries(copy)) {
  test(lang + ' encodes the guest and request in a single draft', () => {
    const values = { name: '  Rūta & Nils #1 ', date: '2027-05-01', time: '19:30', guests: 3 }
    const { url, body } = prepare(t, values)
    const mail = new URL(url)
    assert.equal(mail.pathname, email)
    assert.equal(mail.searchParams.size, 2)
    assert.equal(mail.searchParams.get('body'), body)
    assert.ok(body.endsWith('Rūta & Nils #1'))
    for (const value of [values.date, values.time, '3', t.request]) assert.ok(body.includes(value))
  })
}
