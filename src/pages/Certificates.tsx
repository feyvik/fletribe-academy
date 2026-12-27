import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CertificateCard } from '../components/CertificateCard';
import { SAMPLE_CERTIFICATE } from '../data/certificates';
import type { Certificate } from '../data/models';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';

/** The student's own certificate (once issued), how to earn it, and a lookup by number. */
export default function Certificates() {
  const { profile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mine, setMine] = useState<Certificate[] | null>(isAdmin ? [] : null); // null while loading
  const [number, setNumber] = useState('');

  useEffect(() => {
    document.title = 'Certificates · FLE TRIBE';
    if (!profile || isAdmin) return;
    supabase.from('certificates').select('number, full_name, issued_on').eq('user_id', profile.id)
      .then(({ data }) => setMine((data ?? []) as Certificate[]));
  }, [profile, isAdmin]);

  function find(e: FormEvent) {
    e.preventDefault();
    if (number.trim()) navigate(`/verify/${encodeURIComponent(number.trim().toUpperCase())}`);
  }

  return (
    <>
      <PageHeader title="Certificate of completion">
        Every student who completes the Frontend Developer Program receives a FLE TRIBE certificate with its own certificate number.
        Anyone can open the certificate link to confirm it is genuine.
      </PageHeader>

      {!mine ? <p role="status" className="text-muted">Loading…</p> : <>
      {mine.map((c) => (
        <section key={c.number} className="mb-8 rounded-lg bg-brand p-6 text-white sm:p-8">
          <p className="m-0 font-semibold text-lime">Your certificate is ready</p>
          <p className="mt-2 text-2xl font-extrabold">Congratulations, {c.full_name}.</p>
          <p className="mt-1 text-white/80">Certificate No: <b className="font-mono text-white">{c.number}</b></p>
          <Link to={`/verify/${c.number}`} className="fle-btn fle-btn-win fle-btn-lg mt-6 hover:brightness-95">View, download and share</Link>
        </section>
      ))}

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">What it looks like</h2>
          <Link to="/verify/sample" className="text-sm font-semibold text-accent hover:underline">Open the sample full size</Link>
        </div>
        <CertificateCard certificate={SAMPLE_CERTIFICATE} sample />
      </section>
        <div className="grid content-start gap-8">
        <section>
          <h2 className="mb-3 text-lg font-bold">How to earn it</h2>
          <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-accent">
            <li>Submit every lesson, assignment and reflection in the main course (Weeks 00–19). Each one unlocks the next. Bonus courses are optional.</li>
            <li>Attend the Saturday reviews and explain your work.</li>
            <li>Ship the Week 18 capstone and present it on demo day.</li>
            <li>Get feedback on all your work. Once FLE TRIBE has reviewed every day, your certificate is issued automatically, emailed to you and shown on this page.</li>
          </ol>
        </section>
        <section className="border-t border-line pt-8">
          <h2 className="mb-3 text-lg font-bold">Verify a certificate</h2>
          <form className="grid gap-3" onSubmit={find}>
            <label htmlFor="cert-number" className="text-sm font-semibold">Certificate number</label>
            <div className="flex flex-wrap gap-2">
              <input id="cert-number" autoComplete="off" placeholder="FTL26FE-001" value={number} onChange={(e) => setNumber(e.target.value)}
                     className="min-w-0 flex-1 fle-input font-mono uppercase" />
              <button type="submit" className="fle-btn fle-btn-primary fle-btn-md">Verify</button>
            </div>
          </form>
        </section>
        </div>
      </div>
      </>}
    </>
  );
}
