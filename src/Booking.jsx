import React, { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { email, phone } from './content'
import { rigaNow, prepare } from './reservation'

const times = Array.from({ length: 28 }, (_, i) => 10 + Math.floor(i / 2) + ':' + (i % 2 ? '30' : '00'))

export function Booking({ t }) {
  const [values, set] = useState({ name: '', date: '', time: '19:00', guests: 2 })
  const [error, setError] = useState(false)
  const [review, setReview] = useState(false)
  const [status, setStatus] = useState('')
  const props = (key) => ({
    name: key,
    value: values[key],
    required: true,
    onChange: (e) => {
      set({ ...values, [key]: e.target.value })
      setError(false)
    },
  })
  const { body, url } = prepare(t, values)
  function submit(e) {
    e.preventDefault()
    if (values.date + ' ' + values.time <= rigaNow()) return setError(true)
    setReview(true)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(body)
      setStatus(t.copied)
    } catch {
      setStatus(t.manual)
    }
  }
  return (
    <>
      <div className="eyebrow">Baltā Kaza</div>
      <h2 id="modal-heading">{review ? t.draft : t.reserve}</h2>
      {review ? (
        <div className="review" aria-live="polite">
          <p>{t.draftNote}</p>
          <a href={'mailto:' + email}>{email}</a>
          <pre>{body}</pre>
          <a className="button dark" href={url}>
            {t.send}
            <ArrowUpRight size={17} />
          </a>
          <div>
            <button
              onClick={() => {
                setStatus('')
                setReview(false)
              }}
            >
              {t.edit}
            </button>
            <button onClick={copy}>{t.copy}</button>
          </div>
          <small role="status">{status}</small>
        </div>
      ) : (
        <>
          <p>{t.formNote}</p>
          <form onSubmit={submit}>
            <label>
              {t.date}
              <input aria-invalid={error} type="date" min={rigaNow().slice(0, 10)} {...props('date')} />
            </label>
            <label>
              {t.time}
              <select {...props('time')}>
                {times.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            </label>
            <label>
              {t.people}
              <input type="number" min="1" step="1" {...props('guests')} />
            </label>
            <label>
              {t.nameField}
              <input type="text" autoComplete="name" maxLength="90" pattern=".*\S.*" {...props('name')} />
            </label>
            {error && <small role="alert">{t.invalid}</small>}
            <button className="button dark">
              {t.review}
              <ArrowRight size={18} />
            </button>
          </form>
        </>
      )}
      <a className="call" href="tel:+37123331442">
        {t.call} · {phone}
      </a>
    </>
  )
}
