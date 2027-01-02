import { PlusIcon } from './Icons.jsx';
import { BrandBadge } from './BrandBadge.jsx';
import { formatROI, formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

const ALLOCATION_COLORS = [
  '#0F5C4A',
  '#C69214',
  '#005BAC',
  '#5B3FD9',
  '#0E7490',
  '#C84B0F',
];

export function AssetMonitor({ assets, summary, hidden, onAddAsset, onEditAsset }) {
  const isPositive = summary.gain >= 0;

  return (
    <section aria-labelledby="assets-heading">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 id="assets-heading" className="text-sm font-bold text-ink">
            Monitoring Aset &amp; Investasi
          </h2>
          <p className="text-[11px] text-muted mt-0.5">
            {assets.length} aset · ketuk untuk ubah nilai
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => onAddAsset(e.currentTarget)}
          className="shrink-0 min-h-9 px-3.5 rounded-full glass-btn text-xs font-semibold inline-flex items-center gap-1"
        >
          <PlusIcon className="w-3.5 h-3.5 text-accent" strokeWidth={2.25} />
          <span>Tambah Aset</span>
        </button>
      </div>

      {assets.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-line p-5 text-center space-y-3">
          <p className="text-sm text-muted">
            Belum ada aset tercatat. Tambahkan saham (seperti BMRI, BBCA), emas, reksa dana, atau tabungan investasimu.
          </p>
          <button
            type="button"
            onClick={(e) => onAddAsset(e.currentTarget)}
            className="min-h-10 px-4 rounded-full glass-btn-accent text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <PlusIcon className="w-4 h-4" strokeWidth={2.25} />
            <span>Tambah Aset Pertama</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-surface border border-line overflow-hidden">
          <div className="p-4 border-b border-line space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Nilai portofolio</p>
                <p className="mt-0.5 text-xl font-extrabold text-ink tabular-nums tracking-tight">
                  {hidden ? MASKED_AMOUNT : formatRupiah(summary.totalCurrent)}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                    isPositive
                      ? 'bg-income/12 text-income'
                      : 'bg-expense/12 text-expense'
                  }`}
                >
                  {isPositive ? '▲' : '▼'} {formatROI(summary.roi)}
                </span>
                <p
                  className={`mt-1 text-xs font-semibold tabular-nums ${
                    isPositive ? 'text-income' : 'text-expense'
                  }`}
                >
                  {hidden
                    ? MASKED_AMOUNT
                    : `${isPositive ? '+' : '−'}${formatRupiah(Math.abs(summary.gain))}`}
                </p>
              </div>
            </div>

            {summary.totalCurrent > 0 && (
              <div
                aria-hidden="true"
                className="h-2 rounded-full bg-bg overflow-hidden flex gap-0.5"
              >
                {assets
                  .filter((a) => a.current > 0)
                  .map((asset, idx) => {
                    const share = (asset.current / summary.totalCurrent) * 100;
                    return (
                      <div
                        key={asset.id}
                        style={{
                          width: `${Math.max(share, 3)}%`,
                          backgroundColor:
                            ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
                        }}
                        className="h-full first:rounded-l-full last:rounded-r-full"
                      />
                    );
                  })}
              </div>
            )}
          </div>

          <ul className="divide-y divide-line">
            {assets.map((asset) => {
              const gain = asset.current - asset.invested;
              const roi = asset.invested > 0 ? gain / asset.invested : 0;
              const positive = gain >= 0;

              return (
                <li key={asset.id}>
                  <button
                    type="button"
                    onClick={(e) => onEditAsset(asset, e.currentTarget)}
                    aria-label={`Atur aset ${asset.name}`}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-bg/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BrandBadge item={asset} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">
                          {asset.name}
                        </p>
                        <p className="text-xs text-muted mt-0.5 truncate tabular-nums">
                          {asset.kind}
                          {!hidden ? ` · Modal ${formatRupiah(asset.invested)}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-ink tabular-nums">
                        {hidden ? MASKED_AMOUNT : formatRupiah(asset.current)}
                      </p>
                      <p
                        className={`text-xs font-semibold tabular-nums mt-0.5 ${
                          positive ? 'text-income' : 'text-expense'
                        }`}
                      >
                        {positive ? '▲' : '▼'} {formatROI(roi)}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
