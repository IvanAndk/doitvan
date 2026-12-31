import { formatROI, formatRupiah, MASKED_AMOUNT } from '../lib/format.js';

export function AssetMonitor({ assets, summary, hidden }) {
  const isPositive = summary.gain >= 0;

  return (
    <section aria-labelledby="assets-heading">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <h2 id="assets-heading" className="text-sm font-semibold text-ink">
          Monitoring Aset
        </h2>
        <span
          className={`text-xs font-semibold tabular-nums ${
            isPositive ? 'text-income' : 'text-expense'
          }`}
        >
          {isPositive ? '▲' : '▼'} {formatROI(summary.roi)}
        </span>
      </div>

      <div className="rounded-2xl bg-surface border border-line overflow-hidden">
        <div className="px-4 py-3.5 border-b border-line flex items-baseline justify-between gap-3">
          <div>
            <p className="text-xs text-muted">Nilai portofolio</p>
            <p className="mt-0.5 text-lg font-bold text-ink tabular-nums">
              {hidden ? MASKED_AMOUNT : formatRupiah(summary.totalCurrent)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Total imbal hasil</p>
            <p
              className={`mt-0.5 text-xs font-semibold tabular-nums ${
                isPositive ? 'text-income' : 'text-expense'
              }`}
            >
              {hidden
                ? MASKED_AMOUNT
                : `${isPositive ? '+' : '−'}${formatRupiah(Math.abs(summary.gain))}`}
            </p>
          </div>
        </div>

        <ul className="divide-y divide-line">
          {assets.map((asset) => {
            const gain = asset.current - asset.invested;
            const roi = asset.invested > 0 ? gain / asset.invested : 0;
            const positive = gain >= 0;
            return (
              <li
                key={asset.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{asset.name}</p>
                  <p className="text-xs text-muted mt-0.5">{asset.kind}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-ink tabular-nums">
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
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
