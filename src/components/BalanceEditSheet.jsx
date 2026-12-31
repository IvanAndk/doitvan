import { useEffect, useRef, useState } from 'react';
import { XIcon } from './Icons.jsx';
import { formatInputDigits, formatRupiah, parseRupiahInput } from '../lib/format.js';

export function BalanceEditSheet({ wallet, onClose, onSave }) {
  const [amountRaw, setAmountRaw] = useState('');
  const [error, setError] = useState('');
  const amountRef = useRef(null);

  useEffect(() => {
    if (!wallet) return;
    setAmountRaw(formatInputDigits(String(wallet.balance)));
    setError('');

    const frame = requestAnimationFrame(() => {
      const input = amountRef.current;
      if (input) {
        input.focus();
        input.select();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [wallet]);

  useEffect(() => {
    if (!wallet) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wallet, onClose]);

  if (!wallet) return null;

  const handleAmountChange = (e) => {
    setAmountRaw(formatInputDigits(e.target.value));
    if (error) setError('');
  };

  const handleZero = () => {
    setAmountRaw('0');
    if (error) setError('');
    amountRef.current?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amountRaw === '') {
      setError('Isi saldo, boleh Rp 0.');
      amountRef.current?.focus();
      return;
    }

    onSave(wallet.id, parseRupiahInput(amountRaw));
    onClose();
  };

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
        aria-labelledby="balance-edit-title"
        className="w-full max-w-[440px] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-surface border-t border-x border-line p-5 pb-[calc(20px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="balance-edit-title" className="text-base font-bold text-ink">
              Ubah Saldo {wallet.name}
            </h2>
            <p className="mt-0.5 text-xs text-muted tabular-nums">
              Saldo saat ini: {formatRupiah(wallet.balance)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 -mt-1 -mr-2 rounded-xl flex items-center justify-center text-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="edit-balance-amount" className="block text-xs font-semibold text-muted mb-1.5">
              Saldo baru
            </label>
            <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <span className="text-sm font-semibold text-muted mr-2">Rp</span>
              <input
                ref={amountRef}
                id="edit-balance-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={amountRaw}
                onChange={handleAmountChange}
                className="w-full py-3 bg-transparent text-lg font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              Mengubah saldo langsung, tidak tercatat sebagai transaksi.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-expense">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleZero}
              className="min-h-12 rounded-xl border border-line bg-bg text-ink text-sm font-semibold hover:bg-surface active:scale-[0.99] transition-colors cursor-pointer"
            >
              Jadikan Rp 0
            </button>
            <button
              type="submit"
              className="min-h-12 rounded-xl bg-accent text-accent-ink text-sm font-semibold active:scale-[0.99] transition-transform cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
