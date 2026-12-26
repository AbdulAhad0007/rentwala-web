'use client';

import { useState, type FormEvent } from 'react';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (name.trim().length < 2) return setStatus({ type: 'err', text: 'Please enter your name (at least 2 characters).' });
    if (!email.includes('@')) return setStatus({ type: 'err', text: 'Please enter a valid email address.' });
    if (subject.trim().length < 2) return setStatus({ type: 'err', text: 'Please enter a brief subject.' });
    if (message.trim().length < 10) return setStatus({ type: 'err', text: 'Please write at least 10 characters in your message.' });

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const json = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!res.ok || !json?.ok) {
        setStatus({ type: 'err', text: json?.message ?? 'Unable to send your message right now. Please try email instead.' });
      } else {
        setStatus({ type: 'ok', text: json.message ?? 'Message received.' });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setStatus({ type: 'err', text: 'Network error while sending message. Check your connection and try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8" noValidate>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave empty</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="contact-name" className="block text-sm font-semibold text-fg">
          Full name
        </label>
        <input
          id="contact-name"
          name="name"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-sm font-semibold text-fg">
          Email address
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-sm font-semibold text-fg">
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          required
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Closed testing access, listing help, or booking support"
          className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-fg">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share details of how we can help..."
          className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg p-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none"
        />
      </div>

      {status && (
        <div
          role={status.type === 'err' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            status.type === 'ok' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
          }`}
        >
          {status.text}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary-pressed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? 'Sending message...' : 'Send Message'}
      </button>
    </form>
  );
}
