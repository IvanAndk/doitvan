import { useMemo, useState } from 'react';
import { TransactionRow } from '../components/TransactionRow.jsx';
import { formatDateHeading } from '../lib/format.js';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'income', label: 'Pemasukan' },
  { id: 'expense', label: 'Pengeluaran' },
  { id: 'transfer', label: 'Transfer' },
];

export function HistoryScreen({ transactions, wallets, onResetTransactions }) {
  const [filter, setFilter] = useState('all');

  const handleClearHistory = () => {
    if (
      window.confirm(
        'Hapus semua riwayat transaksi sehingga Pemasukan dan Pengeluaran menjadi Rp 0? Saldo dompet dan aset tidak berubah.'
      )
    ) {
      onResetTransactions();
    }
  };

  const walletMap = useMemo(() => {
    const map = {};
    for (const w of wallets) map[w.id] = w;
    return map;
  }, [wallets]);

  const groups = useMemo(() => {
    const filtered =
      filter === 'all' ? transactions : transactions.filter((tx) => tx.type === filter);

    const byDate = new Map();
    for (const tx of filtered) {
      if (!byDate.has(tx.date)) byDate.set(tx.date, []);
      byDate.get(tx.date).push(tx);
    }

    return Array.from(byDate.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [transactions, filter]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1" role="group" aria-label="Filter transaksi">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={`shrink-0 min-h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'bg-surface text-muted border-line hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {transactions.length > 0 && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted tabular-nums">
            {transactions.length} transaksi tercatat
          </span>
          <button
            type="button"
            onClick={handleClearHistory}
            className="min-h-9 px-3 rounded-xl border border-line bg-surface text-xs font-semibold text-expense hover:bg-bg transition-colors cursor-pointer"
          >
            Kosongkan riwayat
          </button>
        </div>
      )}

      {groups.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-line p-6 text-center">
          <p className="text-sm text-muted">
            {transactions.length === 0
              ? 'Belum ada riwayat transaksi. Catat lewat tombol +.'
              : 'Belum ada transaksi untuk filter ini. Catat lewat tombol +.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(([date, items]) => (
            <section key={date} aria-label={formatDateHeading(date)}>
              <h2 className="sticky top-0 z-10 bg-bg/95 py-1.5 text-xs font-semibold text-muted">
                {formatDateHeading(date)}
              </h2>
              <ul className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
                {items.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} walletMap={walletMap} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
