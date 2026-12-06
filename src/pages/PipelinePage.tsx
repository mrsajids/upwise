import { useState, type FormEvent } from 'react';
import { QuickApplicationsSection } from '../components/QuickApplicationsSection';
import { useTracker } from '../hooks/useTracker';
import type { ApplicationStatus } from '../types/tracker';
import { todayISO } from '../utils/trackerMetrics';

const STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
  badge: string;
}[] = [
  {
    value: 'applied',
    label: 'Applied',
    badge: 'bg-slate-100 text-slate-700',
  },
  {
    value: 'recruiter_call',
    label: 'Recruiter Call',
    badge: 'bg-brand-50 text-brand-700',
  },
  {
    value: 'technical_round',
    label: 'Technical Round',
    badge: 'bg-amber-50 text-amber-700',
  },
  {
    value: 'final_round',
    label: 'HR / Final Round',
    badge: 'bg-indigo-50 text-indigo-700',
  },
  {
    value: 'offer',
    label: 'Offer',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    badge: 'bg-red-50 text-red-700',
  },
];

export function PipelinePage() {
  const {
    state,
    syncStatus,
    updatePracticeTotals,
    addJobApplication,
    updateJobApplication,
    deleteJobApplication,
    addQuickApplicationLog,
    updateQuickApplicationCount,
    deleteQuickApplicationLog,
  } = useTracker();

  const [dsaDraft, setDsaDraft] = useState<number | null>(null);
  const [mockDraft, setMockDraft] = useState<number | null>(null);
  const [totalsNotice, setTotalsNotice] = useState<string | null>(null);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('applied');
  const [appliedDate, setAppliedDate] = useState(todayISO());
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const dsaValue = dsaDraft ?? state.pipeline.dsaTotal;
  const mockValue = mockDraft ?? state.pipeline.mockTotal;

  function handleSaveTotals(event: FormEvent) {
    event.preventDefault();
    updatePracticeTotals(dsaValue, mockValue);
    setDsaDraft(null);
    setMockDraft(null);
    setTotalsNotice('DSA and mock interview totals saved.');
  }

  async function handleAddApplication(event: FormEvent) {
    event.preventDefault();
    if (!company.trim() || !role.trim()) {
      setFormError('Enter both company name and role.');
      return;
    }
    setFormError(null);

    await addJobApplication({
      company: company.trim(),
      role: role.trim(),
      status,
      appliedDate: appliedDate || todayISO(),
      jobUrl: jobUrl.trim(),
      notes: notes.trim(),
    });

    setCompany('');
    setRole('');
    setStatus('applied');
    setAppliedDate(todayISO());
    setJobUrl('');
    setNotes('');
  }

  const filteredApps = state.applicationsList.filter((app) => {
    const matchesStatus =
      filterStatus === 'all' || app.status === filterStatus;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      app.company.toLowerCase().includes(q) ||
      app.role.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Pipeline Summary + Practice Totals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          {[
            { label: 'Applications', value: state.pipeline.applications },
            { label: 'Recruiter calls', value: state.pipeline.recruiterCalls },
            { label: 'Technical rounds', value: state.pipeline.technicalRounds },
            { label: 'Final / offers', value: state.pipeline.finalRounds },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-xs ring-1 ring-line"
            >
              <span className="text-xs font-semibold text-muted">
                {stat.label}
              </span>
              <span className="mt-2 text-2xl font-bold text-ink">
                {stat.value}
              </span>
            </div>
          ))}
        </section>

        <form
          onSubmit={handleSaveTotals}
          className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-line lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">
              DSA & mock interview totals
            </h2>
            <button
              type="submit"
              disabled={syncStatus === 'saving'}
              className="rounded-xl bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
            >
              Save totals
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="dsaTotalInput"
                className="mb-1 block text-[11px] font-semibold text-muted"
              >
                DSA solved (goal: {state.planConfig.dsaTarget})
              </label>
              <input
                id="dsaTotalInput"
                type="number"
                min={0}
                value={dsaValue}
                onChange={(e) => setDsaDraft(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="mockTotalInput"
                className="mb-1 block text-[11px] font-semibold text-muted"
              >
                Mock interviews
              </label>
              <input
                id="mockTotalInput"
                type="number"
                min={0}
                value={mockValue}
                onChange={(e) =>
                  setMockDraft(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>
          {totalsNotice && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {totalsNotice}
            </p>
          )}
        </form>
      </div>

      {/* Quick Daily Applications Module */}
      <QuickApplicationsSection
        logs={state.quickApplicationsList}
        saving={syncStatus === 'saving'}
        onAdd={addQuickApplicationLog}
        onUpdateCount={updateQuickApplicationCount}
        onDelete={deleteQuickApplicationLog}
      />

      {/* Add Application Form */}
      <section className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-line">
        <h3 className="text-base font-bold text-ink">Add job application</h3>
        <p className="mt-0.5 text-xs text-muted">
          Track each company and update its stage as you progress.
        </p>

        <form
          onSubmit={handleAddApplication}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <div className="sm:col-span-3">
            <label
              htmlFor="appCompany"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Company
            </label>
            <input
              id="appCompany"
              type="text"
              placeholder="e.g. Razorpay"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="appRole"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Role
            </label>
            <input
              id="appRole"
              type="text"
              placeholder="e.g. Frontend Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="appStatus"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Stage
            </label>
            <select
              id="appStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="appDate"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Applied date
            </label>
            <input
              id="appDate"
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="appUrl"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Job URL (optional)
            </label>
            <input
              id="appUrl"
              type="url"
              placeholder="https://..."
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="appNotes"
              className="mb-1 block text-xs font-semibold text-muted"
            >
              Notes (optional)
            </label>
            <input
              id="appNotes"
              type="text"
              placeholder="Referral, recruiter contact, interview feedback..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={syncStatus === 'saving'}
              className="w-full rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 disabled:opacity-60"
            >
              + Add
            </button>
          </div>
        </form>

        {formError && (
          <p className="mt-3 text-xs font-medium text-red-600" role="alert">
            {formError}
          </p>
        )}
      </section>

      {/* Applications List */}
      <section className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-line">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filterStatus === 'all'
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface text-muted hover:text-ink'
              }`}
            >
              All ({state.applicationsList.length})
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilterStatus(opt.value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterStatus === opt.value
                    ? 'bg-brand-500 text-white'
                    : 'bg-surface text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            placeholder="Search company or role…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none sm:w-56"
          />
        </div>

        {filteredApps.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-surface/50 p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              No applications found
            </p>
            <p className="mt-1 text-xs text-muted">
              Add your first application above to start tracking your pipeline.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-muted">
                  <th className="py-3 pr-4">Company & Role</th>
                  <th className="py-3 pr-4">Applied</th>
                  <th className="py-3 pr-4">Stage</th>
                  <th className="py-3 pr-4">Notes</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredApps.map((app) => {
                  const statusMeta =
                    STATUS_OPTIONS.find((s) => s.value === app.status) ??
                    STATUS_OPTIONS[0];
                  return (
                    <tr key={app.id} className="align-top">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-ink">{app.company}</p>
                        <p className="text-xs text-muted">{app.role}</p>
                        {app.jobUrl && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-0.5 inline-block text-[11px] font-medium text-brand-500 hover:underline"
                          >
                            View posting ↗
                          </a>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs whitespace-nowrap text-muted">
                        {app.appliedDate}
                      </td>
                      <td className="py-3.5 pr-4">
                        <select
                          aria-label={`Stage for ${app.company}`}
                          value={app.status}
                          onChange={(e) =>
                            updateJobApplication(app.id, {
                              status: e.target.value as ApplicationStatus,
                            })
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold focus:outline-none ${statusMeta.badge}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="max-w-xs py-3.5 pr-4 text-xs text-muted">
                        {app.notes || '—'}
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteJobApplication(app.id)}
                          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
