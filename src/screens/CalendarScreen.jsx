import { useMemo, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons.jsx';
import { TransactionRow } from '../components/TransactionRow.jsx';
import { formatDate, toISODate } from '../lib/format.js';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6.
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toISODate(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function CalendarScreen({ transactions, wallets }) {
  const today = new Date();
  const todayISO = toISODate(today);

  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const walletMap = useMemo(() => {
    const map = {};
    for (const w of wallets) map[w.id] = w;
    return map;
  }, [wallets]);

  const txByDate = useMemo(() => {
    const map = {};
    for (const tx of transactions) {
      if (!map[tx.date]) map[tx.date] = [];
      map[tx.date].push(tx);
    }
    return map;
  }, [transactions]);

  const cells = useMemo(() => getMonthGrid(cursor.year, cursor.month), [cursor]);
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const selectedItems = txByDate[selectedISO] || [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-surface border border-line p-4" aria-label="Kalender transaksi">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-ink hover:bg-bg transition-colors cursor-pointer"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <h2 className="text-sm font-bold text-ink capitalize">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-ink hover:bg-bg transition-colors cursor-pointer"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((day) => (
            <div key={day} className="text-[11px] font-semibold text-muted py-1">
              {day}
            </div>
          ))}

          {cells.map((iso, index) => {
            if (!iso) return <div key={`empty-${index}`} className="h-11" />;
            const dayNum = Number(iso.slice(8, 10));
            const isSelected = iso === selectedISO;
            const isToday = iso === todayISO;
            const hasTx = Boolean(txByDate[iso]?.length);

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedISO(iso)}
                aria-pressed={isSelected}
                aria-label={`${formatDate(iso, { day: 'numeric', month: 'long', year: 'numeric' })}${hasTx ? `, ${txByDate[iso].length} transaksi` : ''}`}
                className={`h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm tabular-nums transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-accent text-accent-ink font-bold'
                    : isToday
                      ? 'bg-bg text-accent font-bold border border-line'
                      : 'text-ink hover:bg-bg'
                }`}
              >
                <span className="leading-none">{dayNum}</span>
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    hasTx
                      ? isSelected
                        ? 'bg-accent-ink'
                        : 'bg-accent'
                      : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="selected-day-heading">
        <h3 id="selected-day-heading" className="text-xs font-semibold text-muted mb-2">
          {formatDate(selectedISO, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </h3>

        {selectedItems.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-line p-5 text-center">
            <p className="text-sm text-muted">Tidak ada transaksi pada tanggal ini.</p>
          </div>
        ) : (
          <ul className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
            {selectedItems.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} walletMap={walletMap} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
