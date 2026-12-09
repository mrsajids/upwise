import { Check } from 'lucide-react';
import type { TaskDefinition } from '../types/tracker';

interface TaskChecklistItemProps {
  task: TaskDefinition;
  checked: boolean;
  onToggle: () => void;
}

export function TaskChecklistItem({
  task,
  checked,
  onToggle,
}: TaskChecklistItemProps) {
  return (
    <label
      className={`group flex cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-all duration-150 select-none ${
        checked
          ? 'border-emerald-500/30 bg-emerald-500/[0.06] shadow-xs dark:border-emerald-500/35 dark:bg-emerald-500/10'
          : 'border-line bg-card hover:border-brand-500/40 hover:bg-surface/60'
      }`}
    >
      <span className="relative flex shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-md border-[1.75px] transition-all duration-200 group-active:scale-90 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
            checked
              ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
              : 'border-slate-300 bg-surface/60 text-transparent group-hover:border-brand-500 group-hover:bg-brand-50/50 dark:border-slate-600 dark:bg-slate-800/60'
          }`}
        >
          <Check
            size={12}
            strokeWidth={2.75}
            className={`transition-all duration-200 ${
              checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          />
        </span>
      </span>

      <div className="min-w-0 flex-1">
        <span
          className={`block text-sm font-semibold transition-colors ${
            checked
              ? 'text-emerald-800 line-through decoration-emerald-500/60 dark:text-emerald-300'
              : 'text-ink'
          }`}
        >
          {task.title}
        </span>
        <span className="mt-0.5 block text-xs text-muted">{task.detail}</span>
      </div>

      {checked && (
        <span className="hidden shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-block dark:text-emerald-300">
          Done
        </span>
      )}
    </label>
  );
}
