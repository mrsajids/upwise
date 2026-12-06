import { useState, type FormEvent } from 'react';
import type { QuickApplicationLog } from '../types/tracker';
import { todayISO } from '../utils/trackerMetrics';

const ROLE_PRESETS = [
  'React Developer',
  'Frontend Developer',
  'Full Stack Developer',
  'Java Full Stack',
  'Software Engineer',
  'Custom',
];

const PLATFORM_PRESETS = [
  'LinkedIn',
  'Naukri',
  'Instahyre',
  'Wellfound',
  'Indeed',
  'Company Site',
  'Referral',
  'Other',
];

interface QuickApplicationsSectionProps {
  logs: QuickApplicationLog[];
  saving: boolean;
  onAdd: (input: Omit<QuickApplicationLog, 'id'>) => Promise<void>;
  onUpdateCount: (id: string, count: number) => void;
  onDelete: (id: string) => void;
}

export function QuickApplicationsSection({
  logs,
  saving,
  onAdd,
  onUpdateCount,
  onDelete,
}: QuickApplicationsSectionProps) {
  const [rolePreset, setRolePreset] = useState(ROLE_PRESETS[0]);
  const [customRole, setCustomRole] = useState('');
  const [platformPreset, setPlatformPreset] = useState(PLATFORM_PRESETS[0]);
  const [customPlatform, setCustomPlatform] = useState('');
  const [appliedDate, setAppliedDate] = useState(todayISO());
  const [count, setCount] = useState(5);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const totalQuickCount = logs.reduce((sum, item) => sum + item.count, 0);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const resolvedRole =
      rolePreset === 'Custom' ? customRole.trim() : rolePreset;
    const resolvedPlatform =
      platformPreset === 'Other' ? customPlatform.trim() : platformPreset;

    if (!resolvedRole || !resolvedPlatform) {
      setError('Select or enter both a role and platform.');
      return;
    }

    if (count < 1) {
      setError('Count must be at least 1.');
      return;
    }

    setError(null);
    await onAdd({
      appliedDate: appliedDate || todayISO(),
      role: resolvedRole,
      platform: resolvedPlatform,
      count,
      notes: notes.trim(),
    });

    setNotes('');
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">
            Quick daily applications
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Log bulk applications by role and job portal (LinkedIn, Naukri,
            etc.) without entering each company.
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          {totalQuickCount} quick-applied
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
      >
        <div className="sm:col-span-3">
          <label
            htmlFor="quickRole"
            className="mb-1 block text-xs font-semibold text-muted"
          >
            Role
          </label>
          <select
            id="quickRole"
            value={rolePreset}
            onChange={(e) => setRolePreset(e.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
          >
            {ROLE_PRESETS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {rolePreset === 'Custom' && (
            <input
              type="text"
              placeholder="Enter custom role"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              className="mt-2 w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
            />
          )}
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="quickPlatform"
            className="mb-1 block text-xs font-semibold text-muted"
          >
            Platform
          </label>
          <select
            id="quickPlatform"
            value={platformPreset}
            onChange={(e) => setPlatformPreset(e.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
          >
            {PLATFORM_PRESETS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {platformPreset === 'Other' && (
            <input
              type="text"
              placeholder="Enter platform name"
              value={customPlatform}
              onChange={(e) => setCustomPlatform(e.target.value)}
              className="mt-2 w-full rounded-xl border border-line px-3 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
            />
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="quickDate"
            className="mb-1 block text-xs font-semibold text-muted"
          >
            Date
          </label>
          <input
            id="quickDate"
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="quickCount"
            className="mb-1 block text-xs font-semibold text-muted"
          >
            Count
          </label>
          <input
            id="quickCount"
            type="number"
            min={1}
            value={count}
            onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink focus:border-brand-500 focus:outline-none"
          />
          <div className="mt-1.5 flex gap-1">
            {[1, 5, 10, 25].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCount(preset)}
                className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted hover:text-ink"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start pt-5 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-500/20 transition hover:bg-brand-600 disabled:opacity-60"
          >
            + Log batch
          </button>
        </div>

        <div className="sm:col-span-12">
          <input
            type="text"
            placeholder="Optional note (e.g. Easy Apply sprint, Bengaluru React roles)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-line px-3 py-2 text-xs text-ink focus:border-brand-500 focus:outline-none"
          />
        </div>
      </form>

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}

      {logs.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs font-semibold text-muted">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Platform</th>
                <th className="py-2.5 pr-4">Count</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4 text-xs whitespace-nowrap text-muted">
                    {log.appliedDate}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="font-semibold text-ink">{log.role}</span>
                    {log.notes && (
                      <span className="block text-[11px] text-muted">
                        {log.notes}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink">
                      {log.platform}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCount(log.id, Math.max(1, log.count - 1))
                        }
                        disabled={log.count <= 1}
                        className="h-6 w-6 rounded-md border border-line text-xs font-bold text-muted hover:bg-surface disabled:opacity-40"
                        aria-label="Decrease count"
                      >
                        -
                      </button>
                      <span className="min-w-6 text-center text-sm font-bold text-ink">
                        {log.count}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateCount(log.id, log.count + 1)}
                        className="h-6 w-6 rounded-md border border-line text-xs font-bold text-muted hover:bg-surface"
                        aria-label="Increase count"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(log.id)}
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
