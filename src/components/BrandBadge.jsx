import { useEffect, useState } from 'react';
import { lookupLiveBrandLogo, resolveBrand } from '../lib/brandLogos.js';

export function BrandBadge({ item, size = 'md', rounded = 'full' }) {
  const brand = resolveBrand(item);
  const [liveUrl, setLiveUrl] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const candidateText = item?.note || item?.name || '';

  useEffect(() => {
    setImgFailed(false);
    if (brand.isRealLogo || !candidateText) {
      setLiveUrl('');
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      lookupLiveBrandLogo(candidateText).then((url) => {
        if (!cancelled && url) setLiveUrl(url);
      });
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [brand.isRealLogo, candidateText]);

  const dim =
    size === 'xs'
      ? { cls: 'w-4 h-4 text-[7px]', px: 16 }
      : size === 'sm'
        ? { cls: 'w-8 h-8 text-[10px]', px: 32 }
        : size === 'lg'
          ? { cls: 'w-11 h-11 text-xs', px: 44 }
          : { cls: 'w-10 h-10 text-[11px]', px: 40 };

  const shapeClass =
    rounded === 'lg'
      ? 'rounded-lg'
      : rounded === 'xl'
        ? 'rounded-xl'
        : rounded === 'sm'
          ? 'rounded-[4px]'
          : 'rounded-full';

  const activeLogoUrl = !imgFailed ? brand.logoUrl || liveUrl : '';

  if (activeLogoUrl) {
    return (
      <div
        className={`${dim.cls} ${shapeClass} shrink-0 bg-white overflow-hidden flex items-center justify-center select-none outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`}
        aria-hidden="true"
      >
        <img
          src={activeLogoUrl}
          alt=""
          width={dim.px}
          height={dim.px}
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover block"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dim.cls} ${shapeClass} shrink-0 flex items-center justify-center font-extrabold tracking-tight select-none outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 overflow-hidden`}
      style={{ backgroundColor: brand.bg, color: brand.fg }}
      aria-hidden="true"
    >
      <CategoryFallbackGlyph brand={brand} />
    </div>
  );
}

export function WalletLogoBadge({ wallet, size = 'xs' }) {
  const resolved = resolveBrand({
    id: wallet?.id,
    name: wallet?.name,
    logoUrl: wallet?.logoUrl,
  });
  const [failed, setFailed] = useState(false);

  const dim =
    size === 'md'
      ? { cls: 'w-9 h-9 text-xs rounded-xl', px: 36 }
      : size === 'sm'
        ? { cls: 'w-7 h-7 text-[10px] rounded-lg', px: 28 }
        : { cls: 'w-4 h-4 text-[7px] rounded-[4px]', px: 16 };

  if (resolved.isRealLogo && resolved.logoUrl && !failed) {
    return (
      <span
        className={`${dim.cls} shrink-0 bg-white overflow-hidden inline-flex items-center justify-center outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`}
        aria-hidden="true"
      >
        <img
          src={resolved.logoUrl}
          alt=""
          width={dim.px}
          height={dim.px}
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover block"
        />
      </span>
    );
  }

  return (
    <span
      className={`${dim.cls} shrink-0 inline-flex items-center justify-center font-extrabold text-white outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`}
      style={{ backgroundColor: wallet?.brand || '#0F5C4A' }}
      aria-hidden="true"
    >
      {(wallet?.initials || wallet?.name || 'D').slice(0, size === 'xs' ? 2 : 3)}
    </span>
  );
}

function CategoryFallbackGlyph({ brand }) {
  switch (brand.glyph) {
    case 'bolt':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M13.5 3L6 13.2h5.2L10.5 21L18 10.8h-5.2L13.5 3Z" />
        </svg>
      );
    case 'fuel':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="4" width="10" height="16" rx="2" />
          <line x1="5" y1="10" x2="15" y2="10" />
          <path d="M15 8l3 2.5V17a1.5 1.5 0 0 0 3 0v-5.5L18.5 8" />
        </svg>
      );
    case 'bowl':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12h16a8 8 0 0 1-16 0Z" />
          <line x1="9" y1="20" x2="15" y2="20" />
        </svg>
      );
    case 'play':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M8 6.5v11l9.5-5.5L8 6.5Z" />
        </svg>
      );
    case 'swap':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 5L3 9l4 4" />
          <path d="M3 9h16" />
          <path d="M17 19l4-4-4-4" />
          <path d="M21 15H5" />
        </svg>
      );
    case 'in':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <line x1="17" y1="7" x2="7" y2="17" />
          <polyline points="17 17 7 17 7 7" />
        </svg>
      );
    default:
      if (brand.text) {
        return <span className="px-0.5 leading-none">{brand.text.slice(0, 4)}</span>;
      }
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l-1 11H7L6 8Z" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
        </svg>
      );
  }
}
