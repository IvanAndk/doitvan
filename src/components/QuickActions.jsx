import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ArrowsLeftRightIcon,
} from './Icons.jsx';

const ACTIONS = [
  {
    type: 'income',
    label: 'Pemasukan',
    Icon: ArrowDownLeftIcon,
    iconClass: 'text-income',
  },
  {
    type: 'expense',
    label: 'Pengeluaran',
    Icon: ArrowUpRightIcon,
    iconClass: 'text-expense',
  },
  {
    type: 'transfer',
    label: 'Transfer',
    Icon: ArrowsLeftRightIcon,
    iconClass: 'text-ink',
  },
];

export function QuickActions({ onAction }) {
  return (
    <section aria-label="Aksi cepat" className="grid grid-cols-3 gap-2.5">
      {ACTIONS.map(({ type, label, Icon, iconClass }) => (
        <button
          key={type}
          type="button"
          onClick={(e) => onAction(type, e.currentTarget)}
          className="min-h-16 flex flex-col items-center justify-center gap-1.5 rounded-xl bg-surface border border-line px-2 py-2.5 text-ink hover:bg-bg active:scale-[0.98] transition-colors cursor-pointer"
        >
          <Icon className={`w-5 h-5 ${iconClass}`} strokeWidth={2} />
          <span className="text-xs font-semibold leading-none">{label}</span>
        </button>
      ))}
    </section>
  );
}
