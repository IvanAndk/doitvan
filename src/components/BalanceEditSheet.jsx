import { useEffect, useRef, useState } from 'react';
import { XIcon } from './Icons.jsx';
import { WALLET_KINDS } from './AddWalletSheet.jsx';
import { formatInputDigits, formatRupiah, parseRupiahInput } from '../lib/format.js';

export function BalanceEditSheet({ wallet, canDelete, onClose, onSave, onDelete }) {
  const [amountRaw, setAmountRaw] = useState('');
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Bank');
  const [error, setError] = useState('');
  const amountRef = useRef(null);

  useEffect(() => {
    if (!wallet) return;
    setAmountRaw(formatInputDigits(String(wallet.balance)));
    setName(wallet.name);
    setKind(wallet.kind || 'Bank');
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

  const handleDelete = () => {
    if (!canDelete) return;
    if (
      window.confirm(
        `Hapus dompet ${wallet.name}? Riwayat transaksi lama yang terkait tetap tersimpan.`
      )
    ) {
      onDelete(wallet.id);
      onClose();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Nama dompet tidak boleh kosong.');
      return;
    }
    if (amountRaw === '') {
      setError('Isi saldo, boleh Rp 0.');
      amountRef.current?.focus();
      return;
    }

    onSave(wallet.id, parseRupiahInput(amountRaw), {
      name: trimmedName,
      kind,
    });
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
              Atur {wallet.name}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-wallet-name" className="block text-xs font-semibold text-muted mb-1.5">
                Nama
              </label>
              <input
                id="edit-wallet-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="edit-wallet-kind" className="block text-xs font-semibold text-muted mb-1.5">
                Jenis akun
              </label>
              <select
                id="edit-wallet-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
              >
                {WALLET_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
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

          {canDelete && (
            <div className="pt-2 border-t border-line flex justify-center">
              <button
                type="button"
                onClick={handleDelete}
                className="min-h-9 px-3 rounded-lg text-xs font-semibold text-expense hover:bg-bg transition-colors cursor-pointer"
              >
                Hapus dompet {wallet.name}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
