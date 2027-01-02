import { useEffect, useMemo, useRef, useState } from 'react';
import { XIcon } from './Icons.jsx';
import { BrandBadge } from './BrandBadge.jsx';
import {
  formatInputDigits,
  formatROI,
  formatRupiah,
  parseRupiahInput,
} from '../lib/format.js';

export const ASSET_KINDS = [
  'Saham',
  'Reksa Dana',
  'Logam Mulia',
  'SBN',
  'Kripto',
  'Deposito',
  'Properti',
  'Lainnya',
];

const ASSET_PRESETS = [
  { name: 'Saham BMRI', kind: 'Saham', ticker: 'BMRI' },
  { name: 'Saham BBCA', kind: 'Saham', ticker: 'BBCA' },
  { name: 'Saham BBRI', kind: 'Saham', ticker: 'BBRI' },
  { name: 'Saham TLKM', kind: 'Saham', ticker: 'TLKM' },
  { name: 'Emas Antam', kind: 'Logam Mulia', ticker: 'ANTM' },
  { name: 'Reksa Dana Pasar Uang', kind: 'Reksa Dana', ticker: 'RDPU' },
  { name: 'SBN ORI', kind: 'SBN', ticker: 'ORI' },
  { name: 'Bitcoin', kind: 'Kripto', ticker: 'BTC' },
  { name: 'Deposito Bank', kind: 'Deposito', ticker: 'DEPO' },
];

export function AddAssetSheet({ open, existingAssets, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Saham');
  const [ticker, setTicker] = useState('');
  const [currentRaw, setCurrentRaw] = useState('');
  const [investedRaw, setInvestedRaw] = useState('');
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  const availablePresets = useMemo(() => {
    const existing = new Set(
      (existingAssets || []).map((a) => a.name.toLowerCase().trim())
    );
    return ASSET_PRESETS.filter((p) => !existing.has(p.name.toLowerCase()));
  }, [existingAssets]);

  useEffect(() => {
    if (!open) return;
    setName('');
    setKind('Saham');
    setTicker('');
    setCurrentRaw('');
    setInvestedRaw('');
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

  const currentVal = parseRupiahInput(currentRaw);
  const investedVal =
    investedRaw === '' ? currentVal : parseRupiahInput(investedRaw);
  const previewGain = currentVal - investedVal;
  const previewRoi = investedVal > 0 ? previewGain / investedVal : 0;

  const handlePreset = (preset) => {
    setName(preset.name);
    setKind(preset.kind);
    setTicker(preset.ticker);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Masukkan nama aset (contoh: Saham BMRI).');
      nameRef.current?.focus();
      return;
    }

    onAdd({
      name: trimmedName,
      kind,
      ticker: ticker.trim().toUpperCase(),
      current: currentVal,
      invested: investedVal,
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
        aria-labelledby="add-asset-title"
        className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-surface border-t border-x border-line p-5 pb-[calc(22px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="add-asset-title" className="text-base font-bold text-ink">
            Tambah Aset Investasi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tambah aset"
            className="w-10 h-10 -mr-1 rounded-full glass-btn flex items-center justify-center"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {availablePresets.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted mb-1.5">Pilihan cepat</p>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
                {availablePresets.map((preset) => {
                  const active =
                    name.trim().toLowerCase() === preset.name.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handlePreset(preset)}
                      className={`shrink-0 min-h-9 px-3 rounded-full text-xs font-semibold ${
                        active ? 'glass-btn-accent' : 'glass-btn'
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
            <label
              htmlFor="asset-name-input"
              className="block text-xs font-semibold text-muted mb-1.5"
            >
              Nama aset
            </label>
            <div className="flex items-center gap-2.5">
              <BrandBadge item={{ name, ticker, kind }} size="md" />
              <input
                ref={nameRef}
                id="asset-name-input"
                type="text"
                placeholder="Contoh: Saham BMRI, Emas Antam"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label
                htmlFor="asset-kind-select"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Kategori aset
              </label>
              <select
                id="asset-kind-select"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
              >
                {ASSET_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="asset-ticker-input"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Kode
              </label>
              <input
                id="asset-ticker-input"
                type="text"
                maxLength={5}
                placeholder="BMRI"
                value={ticker}
                onChange={(e) =>
                  setTicker(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                }
                className="w-full rounded-xl border border-line bg-bg px-2.5 py-2.5 text-sm font-bold uppercase text-center text-ink placeholder:text-muted/50 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="asset-current-input"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Saldo / Nilai saat ini
              </label>
              <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
                <span className="text-sm font-semibold text-muted mr-2">Rp</span>
                <input
                  id="asset-current-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={currentRaw}
                  onChange={(e) => setCurrentRaw(formatInputDigits(e.target.value))}
                  className="w-full py-2.5 bg-transparent text-base font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="asset-invested-input"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Modal awal (opsional)
              </label>
              <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
                <span className="text-sm font-semibold text-muted mr-2">Rp</span>
                <input
                  id="asset-invested-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={currentRaw || '0'}
                  value={investedRaw}
                  onChange={(e) => setInvestedRaw(formatInputDigits(e.target.value))}
                  className="w-full py-2.5 bg-transparent text-base font-bold text-ink tabular-nums placeholder:text-muted/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {currentVal > 0 && (
            <div className="rounded-xl bg-bg border border-line px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="text-muted">Estimasi imbal hasil (ROI)</span>
              <span
                className={`font-bold tabular-nums ${
                  previewGain >= 0 ? 'text-income' : 'text-expense'
                }`}
              >
                {previewGain >= 0 ? '+' : '−'}
                {formatRupiah(Math.abs(previewGain))} ({formatROI(previewRoi)})
              </span>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-expense">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-12 rounded-2xl glass-btn-accent text-sm font-semibold"
          >
            Simpan Aset
          </button>
        </form>
      </div>
    </div>
  );
}
