import {
  CalendarIcon,
  HistoryIcon,
  HomeIcon,
  PlusIcon,
  ReportIcon,
} from './Icons.jsx';

const LEFT_ITEMS = [
  { id: 'home', label: 'Beranda', Icon: HomeIcon },
  { id: 'history', label: 'Riwayat', Icon: HistoryIcon },
];

const RIGHT_ITEMS = [
  { id: 'calendar', label: 'Kalender', Icon: CalendarIcon },
  { id: 'report', label: 'Laporan', Icon: ReportIcon },
];

function NavItem({ item, active, onSelect }) {
  const { id, label, Icon } = item;
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-current={active ? 'page' : undefined}
      className={`flex flex-col items-center justify-center gap-1 min-h-14 w-full transition-colors cursor-pointer ${
        active ? 'text-accent' : 'text-muted hover:text-ink'
      }`}
    >
      <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
      <span className={`text-[11px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
        {label}
      </span>
    </button>
  );
}

export function BottomNav({ activeTab, onSelectTab, onAdd }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-surface border-t border-line pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px_rgba(28,27,24,0.12)] dark:shadow-[0_-4px_20px_-6px_rgba(0,0,0,0.55)]"
    >
      <div className="grid grid-cols-5 items-end px-1 h-16">
        {LEFT_ITEMS.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onSelect={onSelectTab}
          />
        ))}

        <div className="flex items-center justify-center h-full">
          <button
            type="button"
            onClick={(e) => onAdd('expense', e.currentTarget)}
            aria-label="Tambah transaksi"
            className="-mt-6 w-14 h-14 rounded-full bg-accent text-accent-ink flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(15,92,74,0.55)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7)] active:scale-95 transition-transform cursor-pointer"
          >
            <PlusIcon className="w-6 h-6" strokeWidth={2.25} />
          </button>
        </div>

        {RIGHT_ITEMS.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onSelect={onSelectTab}
          />
        ))}
      </div>
    </nav>
  );
}
