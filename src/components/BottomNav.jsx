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
      className={`flex flex-col items-center justify-center gap-0.5 min-h-12 w-full rounded-2xl transition-all ${
        active
          ? 'glass-pill-active text-accent'
          : 'text-muted hover:text-ink'
      }`}
    >
      <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.8} />
      <span className={`text-[10px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
        {label}
      </span>
    </button>
  );
}

export function BottomNav({ activeTab, onSelectTab, onAdd }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[416px] z-30 rounded-[28px] glass-dock px-2 py-1.5 mb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center gap-1">
        {LEFT_ITEMS.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onSelect={onSelectTab}
          />
        ))}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => onAdd('expense', undefined, e.currentTarget)}
            aria-label="Tambah transaksi"
            className="w-12 h-12 rounded-full glass-btn-accent flex items-center justify-center"
          >
            <PlusIcon className="w-6 h-6" strokeWidth={2.4} />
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
