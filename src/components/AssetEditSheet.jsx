import { useEffect, useRef, useState } from 'react';
import { XIcon } from './Icons.jsx';
import { ASSET_KINDS } from './AddAssetSheet.jsx';
import { BrandBadge } from './BrandBadge.jsx';
import {
  formatInputDigits,
  formatROI,
  formatRupiah,
  parseRupiahInput,
} from '../lib/format.js';

export function AssetEditSheet({ asset, onClose, onSave, onDelete }) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Saham');
  const [ticker, setTicker] = useState('');
  const [currentRaw, setCurrentRaw] = useState('');
  const [investedRaw, setInvestedRaw] = useState('');
  const [error, setError] = useState('');
  const currentRef = useRef(null);

  useEffect(() => {
    if (!asset) return;
    setName(asset.name || '');
    setKind(asset.kind || 'Saham');
    setTicker(asset.ticker || '');
    setCurrentRaw(formatInputDigits(String(asset.current)));
    setInvestedRaw(formatInputDigits(String(asset.invested)));
    setError('');

    const frame = requestAnimationFrame(() => {
      const input = currentRef.current;
      if (input) {
        input.focus();
        input.select();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [asset]);

  useEffect(() => {
    if (!asset) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [asset, onClose]);

  if (!asset) return null;

  const currentVal = parseRupiahInput(currentRaw);
  const investedVal = parseRupiahInput(investedRaw);
  const gain = currentVal - investedVal;
  const roi = investedVal > 0 ? gain / investedVal : 0;

  const handleZero = () => {
    setCurrentRaw('0');
    setInvestedRaw('0');
    setError('');
    currentRef.current?.focus();
  };

  const handleDelete = () => {
    if (window.confirm(`Hapus aset ${asset.name} dari portofolio?`)) {
      onDelete(asset.id);
      onClose();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Nama aset tidak boleh kosong.');
      return;
    }
    if (currentRaw === '') {
      setError('Isi saldo aset saat ini, boleh Rp 0.');
      currentRef.current?.focus();
      return;
    }

    onSave(asset.id, {
      name: trimmedName,
      kind,
      ticker: ticker.trim().toUpperCase(),
      current: currentVal,
      invested: investedRaw === '' ? currentVal : investedVal,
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
        aria-labelledby="edit-asset-title"
        className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-surface border-t border-x border-line p-5 pb-[calc(22px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandBadge item={{ name, ticker, kind }} size="md" />
            <div className="min-w-0">
              <h2 id="edit-asset-title" className="text-base font-bold text-ink truncate">
                Atur {asset.name}
              </h2>
              <p className="mt-0.5 text-xs text-muted tabular-nums">
                Nilai saat ini: {formatRupiah(asset.current)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan aset"
            className="w-10 h-10 -mr-1 rounded-full glass-btn flex items-center justify-center shrink-0"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="edit-asset-current"
              className="block text-xs font-semibold text-muted mb-1.5"
            >
              Saldo / Nilai aset saat ini
            </label>
            <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <span className="text-sm font-semibold text-muted mr-2">Rp</span>
              <input
                ref={currentRef}
                id="edit-asset-current"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={currentRaw}
                onChange={(e) => {
                  setCurrentRaw(formatInputDigits(e.target.value));
                  if (error) setError('');
                }}
                className="w-full py-3 bg-transparent text-lg font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-asset-invested"
              className="block text-xs font-semibold text-muted mb-1.5"
            >
              Modal awal (nilai beli)
            </label>
            <div className="flex items-center rounded-xl border border-line bg-bg px-3.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <span className="text-sm font-semibold text-muted mr-2">Rp</span>
              <input
                id="edit-asset-invested"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={investedRaw}
                onChange={(e) => setInvestedRaw(formatInputDigits(e.target.value))}
                className="w-full py-2.5 bg-transparent text-base font-bold text-ink tabular-nums placeholder:text-muted/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl bg-bg border border-line px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-muted">Imbal hasil (ROI)</span>
            <span
              className={`font-bold tabular-nums ${
                gain >= 0 ? 'text-income' : 'text-expense'
              }`}
            >
              {gain >= 0 ? '+' : '−'}
              {formatRupiah(Math.abs(gain))} ({formatROI(roi)})
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-1">
              <label
                htmlFor="edit-asset-ticker"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Kode
              </label>
              <input
                id="edit-asset-ticker"
                type="text"
                maxLength={5}
                placeholder="BMRI"
                value={ticker}
                onChange={(e) =>
                  setTicker(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                }
                className="w-full rounded-xl border border-line bg-bg px-2.5 py-2.5 text-sm font-bold uppercase text-center text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div className="col-span-2">
              <label
                htmlFor="edit-asset-kind"
                className="block text-xs font-semibold text-muted mb-1.5"
              >
                Kategori
              </label>
              <select
                id="edit-asset-kind"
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
          </div>

          <div>
            <label
              htmlFor="edit-asset-name"
              className="block text-xs font-semibold text-muted mb-1.5"
            >
              Nama aset
            </label>
            <input
              id="edit-asset-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-accent"
            />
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
              className="min-h-12 rounded-2xl glass-btn text-sm font-semibold"
            >
              Jadikan Rp 0
            </button>
            <button
              type="submit"
              className="min-h-12 rounded-2xl glass-btn-accent text-sm font-semibold"
            >
              Simpan
            </button>
          </div>

          <div className="pt-2 border-t border-line flex justify-center">
            <button
              type="button"
              onClick={handleDelete}
              className="min-h-10 px-4 rounded-full glass-btn-danger text-xs font-semibold"
            >
              Hapus aset {asset.name}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
