import { Suspense, lazy, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { StudentSummary } from '../../data/models';
import { mainDays } from '../../lib/course';
import { formatDateTime } from '../../lib/format';
import { adminUsers, errorText, supabase } from '../../lib/supabase';
import { CredentialsCard, type SignInDetails } from './shared';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/PageHeader';
import { Pagination } from '../../components/Pagination';
import { usePagination } from '../../lib/pagination';

const OtherPrograms = lazy(() => import('./OtherPrograms').then((m) => ({ default: m.OtherPrograms })));

/** Add students (there is no public sign-up) and see everyone's progress. */
export default function Students() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<(SignInDetails & { name: string }) | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const pager = usePagination(students, 10);

  async function load() {
    const { data, error } = await supabase.rpc('admin_students');
    if (error) setLoadError(errorText(error));
    else setStudents((data ?? []) as StudentSummary[]);
    setLoading(false);
  }

  useEffect(() => {
    document.title = 'Students · Admin · FLE TRIBE';
    load();
  }, []);

  async function add(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await adminUsers<SignInDetails>({ action: 'create', fullName: name.trim(), email: email.trim() });
      setCreated({ ...r, name: name.trim() });
      setName('');
      setEmail('');
      load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  /** Deletes the student's account and all their answers (via the admin-users Edge Function). */
  async function remove(id: string) {
    setDeleting(true);
    setError('');
    try {
      await adminUsers({ action: 'delete', userId: id });
      setStudents((list) => list.filter((s) => s.id !== id));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  }

  const field = 'fle-input';
  return (
    <>
      <PageHeader title="Students" actions={!adding && (
        <button type="button" onClick={() => setAdding(true)} className="fle-btn fle-btn-primary fle-btn-md"><Icon name="plus" className="size-4" /> Add student</button>
      )}>
        There's no public sign-up. Add each student here and send them their sign-in details.
      </PageHeader>

      {adding && (
      <section className="panel mb-8 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Add a student</h2>
          <button type="button" onClick={() => { setAdding(false); setError(''); }} className="fle-btn fle-btn-ghost fle-btn-sm">Close</button>
        </div>
        <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={add} noValidate>
          <div className="grid gap-1.5">
            <label htmlFor="new-name" className="text-sm font-semibold">Full name</label>
            <input id="new-name" autoFocus autoComplete="off" placeholder="As it should appear on the certificate" value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="new-email" className="text-sm font-semibold">Email</label>
            <input id="new-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </div>
          <button type="submit" disabled={busy} className="fle-btn fle-btn-primary fle-btn-md">
            {busy ? 'Adding…' : 'Add student'}
          </button>
        </form>
      </section>
      )}
      {error && <p className="mb-6 rounded-md bg-fri-soft px-3 py-2 text-sm font-semibold text-fri" role="alert">{error}</p>}

      {created && (
        <div className="mb-8">
          <CredentialsCard details={created} heading={`${created.name} has been added`} onClose={() => setCreated(null)} />
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold">
        All students <span className="text-muted">({students.length})</span>
        {students.some((s) => s.reviewed >= mainDays.length) && (
          <span className="ml-2 text-sm font-semibold text-muted">
            {students.filter((s) => s.reviewed >= mainDays.length).length} completed the course
          </span>
        )}
      </h2>
      {loading ? (
        <p role="status" className="text-muted">Loading students…</p>
      ) : loadError ? (
        <p role="alert" className="font-semibold text-fri">{loadError}</p>
      ) : students.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-8 text-center text-muted">No students yet. Use “Add student” to create the first account.</p>
      ) : (
        <div className="panel relative overflow-x-auto">
          <table className="data-table min-w-[860px]">
            <thead>
              <tr>
                <th>Student</th><th>Progress</th><th>Last submitted</th><th>Status</th><th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {pager.pageItems.map((s) => (
                <tr key={s.id} className="align-middle hover:bg-sunk">
                  <td>
                    <Link to={s.id} className="font-semibold hover:text-accent">{s.full_name}</Link>
                    <div className="text-sm text-muted">{s.email}</div>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="fle-progress-track w-28">
                        <div className="fle-progress-fill fle-progress-primary" style={{ width: `${(s.completed / mainDays.length) * 100}%` }} />
                      </div>
                      <span className="text-sm tabular-nums text-muted">{s.completed}/{mainDays.length}</span>
                    </div>
                  </td>
                  <td className="text-sm">{formatDateTime(s.last_submitted_at)}</td>
                  <td className="text-sm">
                    {s.reviewed >= mainDays.length ? (
                      <Link to="/admin/certificates" className="fle-tag fle-tag-lime hover:brightness-95"
                            title="Every main-course day has been reviewed. See their certificate.">
                        Course complete
                      </Link>
                    ) : s.completed >= mainDays.length ? (
                      <Link to="/admin/submissions" className="fle-tag fle-tag-coral hover:brightness-95"
                            title="Their certificate is issued once every main-course day has feedback.">
                        Reviewed {s.reviewed}/{mainDays.length}
                      </Link>
                    ) : s.must_change_password ? (
                      <span className="fle-tag fle-tag-neutral">Hasn't signed in yet</span>
                    ) : (
                      <span className="fle-tag fle-tag-primary">In progress</span>
                    )}
                  </td>
                  <td className="text-right text-sm font-semibold">
                    {confirmDelete === s.id ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="text-fri">Delete {s.full_name} and all their answers?</span>
                        <button type="button" onClick={() => remove(s.id)} disabled={deleting} className="rounded bg-danger px-2.5 py-1 text-on-primary disabled:opacity-60">
                          {deleting ? 'Deleting…' : 'Delete'}
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(null)} className="px-2 py-1 text-muted">Keep</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirmDelete(s.id)} className="px-2 py-1 text-fri hover:underline">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination {...pager} label="Students" />

      {/* Below the student table, so it loads after it: the page doesn't jump when the table appears. */}
      {!loading && <Suspense fallback={null}><OtherPrograms /></Suspense>}
    </>
  );
}
