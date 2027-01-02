import { useEffect, useRef, useState } from 'react';
import { XIcon } from './Icons.jsx';
import { BrandBadge } from './BrandBadge.jsx';
import { CATEGORIES } from '../lib/seed.js';
import {
  lookupLiveBrandLogo,
  QUICK_MERCHANT_CHIPS,
  resolveBrand,
} from '../lib/brandLogos.js';
import {
  formatInputDigits,
  formatRupiah,
  parseRupiahInput,
  toISODate,
} from '../lib/format.js';

const TYPE_OPTIONS = [
  { id: 'income', label: 'Pemasukan' },
  { id: 'expense', label: 'Pengeluaran' },
  { id: 'transfer', label: 'Transfer' },
];

export function TransactionSheet({
  open,
  initialType,
  initialWalletId,
  wallets,
  onClose,
  onSave,
}) {
  const [type, setType] = useState(initialType || 'expense');
  const [amountRaw, setAmountRaw] = useState('');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [toWalletId, setToWalletId] = useState(wallets[1]?.id || wallets[0]?.id || '');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [note, setNote] = useState('');
  const [brandId, setBrandId] = useState('');
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [error, setError] = useState('');

  const amountRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const nextType = initialType || 'expense';
    const preferredFrom =
      initialWalletId && wallets.some((w) => w.id === initialWalletId)
        ? initialWalletId
        : wallets[0]?.id || '';
    const preferredTo =
      wallets.find((w) => w.id !== preferredFrom)?.id || preferredFrom;

    setType(nextType);
    setAmountRaw('');
    setWalletId(preferredFrom);
    setToWalletId(preferredTo);
    setCategory(CATEGORIES[nextType][0]);
    setNote('');
    setBrandId('');
    setDate(toISODate(new Date()));
    setError('');

    const frame = requestAnimationFrame(() => {
      amountRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, initialType, initialWalletId, wallets]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategory(CATEGORIES[nextType][0]);
    if (nextType !== 'expense') setBrandId('');
    setError('');
  };

  const handleAmountChange = (e) => {
    setAmountRaw(formatInputDigits(e.target.value));
    if (error) setError('');
  };

  const handleMerchantChip = (chip) => {
    setNote(chip.label);
    setBrandId(chip.brandId);
    if (type === 'expense' && CATEGORIES.expense.includes(chip.category)) {
      setCategory(chip.category);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseRupiahInput(amountRaw);
    if (amount <= 0) {
      setError('Masukkan jumlah lebih dari Rp 0.');
      amountRef.current?.focus();
      return;
    }

    const sourceWallet = wallets.find((w) => w.id === walletId);
    if (!sourceWallet) {
      setError('Pilih dompet sumber terlebih dahulu.');
      return;
    }

    if (type === 'transfer' && walletId === toWalletId) {
      setError('Dompet asal dan tujuan tidak boleh sama.');
      return;
    }

    if ((type === 'expense' || type === 'transfer') && amount > sourceWallet.balance) {
      setError(`Saldo ${sourceWallet.name} tidak cukup`);
      return;
    }

    const payload = {
      type,
      amount,
      walletId,
      category: type === 'transfer' ? 'Transfer' : category,
      note: note.trim(),
      date: date || toISODate(new Date()),
    };

    if (brandId) payload.brandId = brandId;
    if (type === 'transfer') payload.toWalletId = toWalletId;

    const resolved = resolveBrand({ ...payload });
    if (!resolved.isRealLogo && payload.note) {
      lookupLiveBrandLogo(payload.note);
    }

    onSave(payload);
    onClose();
  };

  const selectedSource = wallets.find((w) => w.id === walletId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-sheet-title"
        className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-surface border-t border-x border-line p-5 pb-[calc(22px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="tx-sheet-title" className="text-base font-bold text-ink">
            Catat Transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form transaksi"
            className="w-10 h-10 -mr-1 rounded-full glass-btn flex items-center justify-center"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div
            role="radiogroup"
            aria-label="Jenis transaksi"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-bg border border-line"
          >
            {TYPE_OPTIONS.map((opt) => {
              const active = type === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleTypeChange(opt.id)}
                  className={`min-h-9 rounded-xl text-xs font-semibold transition-all ${
                    active ? 'glass-pill-active text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="tx-amount" className="block text-xs font-semibold text-muted mb-1.5">
              Jumlah
            </label>
            <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <span className="text-sm font-semibold text-muted mr-2">Rp</span>
              <input
                ref={amountRef}
                id="tx-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={amountRaw}
                onChange={handleAmountChange}
                className="w-full py-3 bg-transparent text-lg font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
              />
            </div>
            {selectedSource && (
              <p className="mt-1 text-[11px] text-muted tabular-nums">
                Saldo {selectedSource.name}: {formatRupiah(selectedSource.balance)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tx-note" className="block text-xs font-semibold text-muted mb-1.5">
              Merchant / Catatan (otomatis tampilkan logo brand)
            </label>
            <div className="flex items-center gap-2.5">
              <BrandBadge item={{ type, category, note, brandId }} size="md" />
              <input
                id="tx-note"
                type="text"
                placeholder="Contoh: Kopi Kenangan, Tiket KAI, Fore"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setBrandId('');
                }}
                className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-accent"
              />
            </div>

            {type === 'expense' && (
              <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
                {QUICK_MERCHANT_CHIPS.map((chip) => {
                  const selected = note.trim().toLowerCase() === chip.label.toLowerCase();
                  return (
                    <button
                      key={chip.brandId}
                      type="button"
                      onClick={() => handleMerchantChip(chip)}
                      className={`shrink-0 min-h-8 px-2.5 rounded-full text-[11px] font-semibold ${
                        selected ? 'glass-btn-accent' : 'glass-btn'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className={type === 'transfer' ? 'grid grid-cols-2 gap-3' : ''}>
            <div>
              <label htmlFor="tx-wallet" className="block text-xs font-semibold text-muted mb-1.5">
                {type === 'transfer' ? 'Dari dompet' : 'Dompet'}
              </label>
              <select
                id="tx-wallet"
                value={walletId}
                onChange={(e) => {
                  setWalletId(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' && (
              <div>
                <label htmlFor="tx-to-wallet" className="block text-xs font-semibold text-muted mb-1.5">
                  Ke dompet
                </label>
                <select
                  id="tx-to-wallet"
                  value={toWalletId}
                  onChange={(e) => {
                    setToWalletId(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-category" className="block text-xs font-semibold text-muted mb-1.5">
                Kategori
              </label>
              <select
                id="tx-category"
                value={type === 'transfer' ? 'Transfer' : category}
                disabled={type === 'transfer'}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink disabled:opacity-60 focus:outline-none focus:border-accent"
              >
                {CATEGORIES[type].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-xs font-semibold text-muted mb-1.5">
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink tabular-nums focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-expense">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-12 rounded-2xl glass-btn-accent text-sm font-semibold"
          >
            Simpan
          </button>
        </form>
      </div>
    </div>
  );
}
