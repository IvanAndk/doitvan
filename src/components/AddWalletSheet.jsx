import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon, XIcon } from './Icons.jsx';
import { formatInputDigits, parseRupiahInput } from '../lib/format.js';

export const WALLET_KINDS = ['Bank', 'Bank Digital', 'E-Wallet', 'Tunai'];

const BRAND_SWATCHES = [
  { hex: '#0F5C4A', label: 'Hijau' },
  { hex: '#0060AF', label: 'Biru' },
  { hex: '#0E7490', label: 'Teal' },
  { hex: '#027A48', label: 'Zamrud' },
  { hex: '#5B3FD9', label: 'Ungu' },
  { hex: '#C84B0F', label: 'Bata' },
  { hex: '#3A3833', label: 'Arang' },
];

const POPULAR_PRESETS = [
  { name: 'Mandiri', kind: 'Bank', brand: '#0060AF', initials: 'MDR' },
  { name: 'BRI', kind: 'Bank', brand: '#0060AF', initials: 'BRI' },
  { name: 'BNI', kind: 'Bank', brand: '#C84B0F', initials: 'BNI' },
  { name: 'Bank Jago', kind: 'Bank Digital', brand: '#5B3FD9', initials: 'JG' },
  { name: 'blu', kind: 'Bank Digital', brand: '#0E7490', initials: 'BLU' },
  { name: 'GoPay', kind: 'E-Wallet', brand: '#027A48', initials: 'GP' },
  { name: 'OVO', kind: 'E-Wallet', brand: '#5B3FD9', initials: 'OVO' },
  { name: 'DANA', kind: 'E-Wallet', brand: '#0060AF', initials: 'DN' },
  { name: 'Tunai', kind: 'Tunai', brand: '#3A3833', initials: 'TN' },
];

export function deriveInitials(rawName) {
  const clean = String(rawName || '')
    .trim()
    .replace(/[^A-Za-z0-9\s]/g, '');
  if (!clean) return 'DM';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    const w = words[0].toUpperCase();
    return w.length <= 3 ? w : w.slice(0, 2);
  }
  return words
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function AddWalletSheet({ open, existingWallets, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Bank');
  const [initials, setInitials] = useState('');
  const [initialsTouched, setInitialsTouched] = useState(false);
  const [brand, setBrand] = useState(BRAND_SWATCHES[0].hex);
  const [balanceRaw, setBalanceRaw] = useState('');
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  const availablePresets = useMemo(() => {
    const existingNames = new Set(
      (existingWallets || []).map((w) => w.name.toLowerCase().trim())
    );
    return POPULAR_PRESETS.filter(
      (p) => !existingNames.has(p.name.toLowerCase())
    );
  }, [existingWallets]);

  useEffect(() => {
    if (!open) return;
    setName('');
    setKind('Bank');
    setInitials('');
    setInitialsTouched(false);
    setBrand(BRAND_SWATCHES[0].hex);
    setBalanceRaw('');
    setError('');

    const frame = requestAnimationFrame(() => {
      nameRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayInitials = (initials || deriveInitials(name)).slice(0, 3).toUpperCase();

  const handlePresetClick = (preset) => {
    setName(preset.name);
    setKind(preset.kind);
    setBrand(preset.brand);
    setInitials(preset.initials);
    setInitialsTouched(true);
    setError('');
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    if (!initialsTouched) {
      setInitials(deriveInitials(val));
    }
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Masukkan nama dompet atau bank.');
      nameRef.current?.focus();
      return;
    }

    const exists = (existingWallets || []).some(
      (w) => w.name.toLowerCase().trim() === trimmedName.toLowerCase()
    );
    if (exists) {
      setError('Dompet atau bank ini sudah ada.');
      nameRef.current?.focus();
      return;
    }

    onAdd({
      name: trimmedName,
      kind,
      brand,
      initials: displayInitials || 'DM',
      balance: parseRupiahInput(balanceRaw),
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
        aria-labelledby="add-wallet-title"
        className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-surface border-t border-x border-line p-5 pb-[calc(20px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="add-wallet-title" className="text-base font-bold text-ink">
            Tambah Dompet &amp; Bank
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tambah dompet"
            className="w-10 h-10 -mr-2 rounded-xl flex items-center justify-center text-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {availablePresets.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted mb-1.5">Pilihan cepat</p>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
                {availablePresets.map((preset) => {
                  const active = name.trim().toLowerCase() === preset.name.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className={`shrink-0 min-h-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-bg text-ink border-line hover:bg-surface'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="wallet-name-input" className="block text-xs font-semibold text-muted mb-1.5">
              Nama dompet atau bank
            </label>
            <div className="flex items-center gap-2.5">
              <div
                className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-xs font-bold tracking-tight text-white"
                style={{ backgroundColor: brand }}
                aria-hidden="true"
              >
                {displayInitials}
              </div>
              <input
                ref={nameRef}
                id="wallet-name-input"
                type="text"
                placeholder="Contoh: Mandiri, GoPay, Tunai"
                value={name}
                onChange={handleNameChange}
                className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="wallet-kind-select" className="block text-xs font-semibold text-muted mb-1.5">
                Jenis akun
              </label>
              <select
                id="wallet-kind-select"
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

            <div>
              <label htmlFor="wallet-initials-input" className="block text-xs font-semibold text-muted mb-1.5">
                Inisial
              </label>
              <input
                id="wallet-initials-input"
                type="text"
                maxLength={3}
                value={initials}
                placeholder={deriveInitials(name)}
                onChange={(e) => {
                  setInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                  setInitialsTouched(true);
                }}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-bold uppercase text-ink text-center focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-muted mb-1.5">
              Warna ikon
            </span>
            <div role="radiogroup" aria-label="Warna ikon dompet" className="flex items-center gap-2">
              {BRAND_SWATCHES.map((swatch) => {
                const selected = brand === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={swatch.label}
                    onClick={() => setBrand(swatch.hex)}
                    style={{ backgroundColor: swatch.hex }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform cursor-pointer ${
                      selected ? 'ring-2 ring-offset-2 ring-offset-surface ring-ink scale-105' : ''
                    }`}
                  >
                    {selected && <CheckIcon className="w-4 h-4" strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="wallet-initial-balance" className="block text-xs font-semibold text-muted mb-1.5">
              Saldo awal
            </label>
            <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <span className="text-sm font-semibold text-muted mr-2">Rp</span>
              <input
                id="wallet-initial-balance"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={balanceRaw}
                onChange={(e) => setBalanceRaw(formatInputDigits(e.target.value))}
                className="w-full py-2.5 bg-transparent text-base font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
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
            className="w-full min-h-12 rounded-xl bg-accent text-accent-ink text-sm font-semibold active:scale-[0.99] transition-transform cursor-pointer"
          >
            Tambah Dompet
          </button>
        </form>
      </div>
    </div>
  );
}
