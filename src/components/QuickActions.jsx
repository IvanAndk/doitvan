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
    accent: false,
    iconClass: 'text-income',
  },
  {
    type: 'expense',
    label: 'Pengeluaran',
    Icon: ArrowUpRightIcon,
    accent: true,
    iconClass: 'text-current',
  },
  {
    type: 'transfer',
    label: 'Transfer',
    Icon: ArrowsLeftRightIcon,
    accent: false,
    iconClass: 'text-ink',
  },
];

export function QuickActions({ onAction }) {
  return (
    <section aria-label="Aksi cepat" className="grid grid-cols-3 gap-2.5">
      {ACTIONS.map(({ type, label, Icon, accent, iconClass }) => (
        <button
          key={type}
          type="button"
          onClick={(e) => onAction(type, undefined, e.currentTarget)}
          className={`min-h-14 flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 ${
            accent ? 'glass-btn-accent' : 'glass-btn'
          }`}
        >
          <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} strokeWidth={2.2} />
          <span className="text-xs font-bold leading-none">{label}</span>
        </button>
      ))}
    </section>
  );
}
