import { resolveBrand } from '../lib/brandLogos.js';

export function BrandBadge({ item, size = 'md' }) {
  const brand = resolveBrand(item);
  const dim =
    size === 'sm'
      ? 'w-8 h-8 text-[10px]'
      : size === 'lg'
        ? 'w-11 h-11 text-xs'
        : 'w-10 h-10 text-[11px]';

  return (
    <div
      className={`${dim} shrink-0 rounded-full flex items-center justify-center font-extrabold tracking-tight select-none border border-black/10 dark:border-white/15 overflow-hidden`}
      style={{ backgroundColor: brand.bg, color: brand.fg }}
      aria-hidden="true"
    >
      <BrandGlyph brand={brand} />
    </div>
  );
}

function BrandGlyph({ brand }) {
  switch (brand.glyph) {
    case 'kai':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <text
            x="4"
            y="23"
            fill={brand.fg}
            fontSize="12.5"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="system-ui, sans-serif"
          >
            KA
          </text>
          <path d="M26.5 12.5L23.5 23.5H27.2L30.2 12.5H26.5Z" fill={brand.accent} />
          <path d="M24 25.5H31.5L30.5 27.5H23L24 25.5Z" fill={brand.fg} />
        </svg>
      );

    case 'fore':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={brand.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4C7.5 4 5 7.5 5 12c0 3.8 2.4 6.8 6 7.6 3.8-.6 8-4.2 8-9.6 0-3.6-2.9-6-7-6Z" />
          <path d="M12 7v13" />
          <path d="M12 12c2-1.8 3.6-2 5-1.5" />
        </svg>
      );

    case 'kenangan':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M12 19.5s-6.5-4.2-6.5-9A3.7 3.7 0 0 1 12 8.1a3.7 3.7 0 0 1 6.5 2.4c0 4.8-6.5 9-6.5 9Z"
            fill={brand.fg}
          />
          <path
            d="M9.5 12.2h5l-.6 3.5a1.5 1.5 0 0 1-1.5 1.2h-.8a1.5 1.5 0 0 1-1.5-1.2l-.6-3.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'gojek':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M17.6 15.5a6.5 6.5 0 1 1 0-7" />
          <circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'indomaret':
      return (
        <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
          <rect x="4" y="8" width="24" height="5" rx="1.5" fill="#E31E24" />
          <rect x="4" y="13.5" width="24" height="5" rx="1.5" fill="#005BAC" />
          <rect x="4" y="19" width="24" height="5" rx="1.5" fill="#FFD100" />
        </svg>
      );

    case 'im3':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <text
            x="4"
            y="22.5"
            fill={brand.fg}
            fontSize="12"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            im
          </text>
          <text
            x="20.5"
            y="23"
            fill={brand.accent}
            fontSize="13.5"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            3
          </text>
        </svg>
      );

    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M5.5 9.5c4.2-1.3 9.2-1 13 1.1" />
          <path d="M6.8 13c3.3-1 7.2-.7 10.2 1" />
          <path d="M8 16.3c2.5-.7 5.3-.5 7.5.8" />
        </svg>
      );

    case 'play':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M8 6.5v11l9.5-5.5L8 6.5Z" />
        </svg>
      );

    case 'cloud':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M7.5 18h9.8a4.2 4.2 0 0 0 .6-8.3A5.5 5.5 0 0 0 7.2 8.3 4.6 4.6 0 0 0 7.5 18Z" />
        </svg>
      );

    case 'wifi-home':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11.5L12 5l8 6.5" />
          <path d="M6.5 10.5V19h11v-8.5" />
          <circle cx="12" cy="14.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );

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
          <path d="M8 8c0-1.5 1-2.5 1-3.5M12 8c0-1.5 1-2.5 1-3.5M16 8c0-1.5 1-2.5 1-3.5" />
        </svg>
      );

    case 'cup':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h10v6a5 5 0 0 1-10 0V8Z" />
          <path d="M16 9h2a2 2 0 0 1 0 4h-2" />
        </svg>
      );

    case 'bag-s':
    case 'bag':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l-1 11H7L6 8Z" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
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
      return (
        <span className="px-0.5 leading-none tracking-tight">
          {(brand.text || brand.name || 'TX').slice(0, 5)}
        </span>
      );
  }
}
