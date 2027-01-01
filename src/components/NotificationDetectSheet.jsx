import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon, ClipboardIcon, XIcon } from './Icons.jsx';
import { CATEGORIES } from '../lib/seed.js';
import { formatSignedRupiah, formatRupiah } from '../lib/format.js';
import {
  parseNotifications,
  SAMPLE_NOTIFICATION_TEXT,
} from '../lib/notificationParser.js';

export function NotificationDetectSheet({
  open,
  initialText = '',
  wallets,
  existingTransactions,
  autoSaveUrl,
  onToggleAutoSaveUrl,
  onClose,
  onSaveBatch,
}) {
  const [tab, setTab] = useState('detect');
  const [rawText, setRawText] = useState('');
  const [items, setItems] = useState([]);
  const [clipboardStatus, setClipboardStatus] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const textareaRef = useRef(null);

  const shortcutUrlPrefix = useMemo(() => {
    if (typeof window === 'undefined') return 'https://ivanandk.github.io/doitvan/?notif=';
    const base = import.meta.env.BASE_URL || '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${window.location.origin}${normalizedBase}?notif=`;
  }, []);

  const applyParsedText = (text) => {
    setRawText(text);
    const parsed = parseNotifications(text, {
      wallets,
      fallbackWalletId: wallets[0]?.id || 'bca',
      existingTransactions,
    });
    setItems(
      parsed.map((item) => ({
        ...item,
        selected: !item.isDuplicate,
      }))
    );
  };

  useEffect(() => {
    if (!open) return;
    setTab('detect');
    setClipboardStatus('');
    setCopiedLink(false);
    applyParsedText(initialText || '');

    if (!initialText) {
      const frame = requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [open, initialText]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const walletMap = {};
  for (const w of wallets) walletMap[w.id] = w;

  const handleReadClipboard = async () => {
    setClipboardStatus('');
    if (!navigator.clipboard?.readText) {
      setClipboardStatus('Browser tidak mendukung baca papan klip otomatis. Tempel manual di kotak teks.');
      textareaRef.current?.focus();
      return;
    }
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip || !clip.trim()) {
        setClipboardStatus('Papan klip kosong. Salin teks atau tangkapan layar notifikasi dulu.');
        return;
      }
      applyParsedText(clip);
    } catch {
      setClipboardStatus('Izin papan klip ditolak. Ketuk tahan di kotak teks lalu pilih Tempel.');
      textareaRef.current?.focus();
    }
  };

  const handleCopyShortcutLink = async () => {
    try {
      await navigator.clipboard.writeText(shortcutUrlPrefix);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const updateItem = (tempId, patch) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.tempId !== tempId) return it;
        const next = { ...it, ...patch };
        if (patch.type && patch.type !== it.type) {
          next.category = CATEGORIES[patch.type][0];
        }
        return next;
      })
    );
  };

  const selectedItems = items.filter((it) => it.selected && it.amount > 0);

  const handleSave = (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) return;

    const payloads = selectedItems.map((it) => {
      const tx = {
        type: it.type,
        amount: it.amount,
        walletId: it.walletId,
        category: it.type === 'transfer' ? 'Transfer' : it.category,
        note: it.note.trim(),
        date: it.date,
        notifKey: it.notifKey,
      };
      if (it.type === 'transfer') {
        tx.toWalletId =
          it.toWalletId && it.toWalletId !== it.walletId
            ? it.toWalletId
            : wallets.find((w) => w.id !== it.walletId)?.id || it.walletId;
      }
      return tx;
    });

    onSaveBatch(payloads);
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
        aria-labelledby="notif-sheet-title"
        className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-surface border-t border-x border-line p-5 pb-[calc(20px+env(safe-area-inset-bottom))] animate-sheet-up"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="notif-sheet-title" className="text-base font-bold text-ink">
              Deteksi Notifikasi Bank &amp; Dompet
            </h2>
            <p className="mt-0.5 text-xs text-muted truncate">
              {wallets.map((w) => w.name).join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup deteksi notifikasi"
            className="w-10 h-10 -mt-1 -mr-2 rounded-xl flex items-center justify-center text-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Mode deteksi notifikasi"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-bg border border-line mb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'detect'}
            onClick={() => setTab('detect')}
            className={`min-h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'detect'
                ? 'bg-surface text-ink border border-line'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
          >
            Deteksi Teks
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ios'}
            onClick={() => setTab('ios')}
            className={`min-h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'ios'
                ? 'bg-surface text-ink border border-line'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
          >
            Otomasi iPhone
          </button>
        </div>

        {tab === 'detect' ? (
          <form onSubmit={handleSave} className="space-y-4" noValidate>
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <button
                  type="button"
                  onClick={handleReadClipboard}
                  className="min-h-9 px-3 rounded-xl bg-accent text-accent-ink text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <ClipboardIcon className="w-4 h-4" strokeWidth={2} />
                  <span>Baca Papan Klip</span>
                </button>

                <div className="flex items-center gap-2">
                  {rawText ? (
                    <button
                      type="button"
                      onClick={() => applyParsedText('')}
                      className="min-h-9 px-2.5 rounded-lg text-xs font-semibold text-muted hover:text-ink cursor-pointer"
                    >
                      Bersihkan
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyParsedText(SAMPLE_NOTIFICATION_TEXT)}
                      className="min-h-9 px-2.5 rounded-lg text-xs font-semibold text-accent hover:underline cursor-pointer"
                    >
                      Coba contoh
                    </button>
                  )}
                </div>
              </div>

              <label htmlFor="notif-raw-input" className="sr-only">
                Teks notifikasi bank atau e-wallet
              </label>
              <textarea
                ref={textareaRef}
                id="notif-raw-input"
                rows={4}
                value={rawText}
                onChange={(e) => applyParsedText(e.target.value)}
                placeholder="Tempel teks notifikasi push, email, SMS, atau hasil ekstrak tangkapan layar dari BCA, Seabank, Krom, atau Shopeepay..."
                className="w-full rounded-xl border border-line bg-bg p-3 text-xs leading-relaxed text-ink placeholder:text-muted/70 focus:outline-none focus:border-accent"
              />

              {clipboardStatus && (
                <p role="status" className="mt-1.5 text-xs font-medium text-expense">
                  {clipboardStatus}
                </p>
              )}
            </div>

            {rawText.trim() !== '' && items.length === 0 && (
              <div className="rounded-xl bg-bg border border-line p-3.5">
                <p className="text-xs text-muted">
                  Belum menemukan transaksi bernominal Rupiah (contoh: <span className="font-semibold text-ink">Rp 45.000</span>) pada teks di atas.
                </p>
              </div>
            )}

            {items.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <p className="text-xs font-semibold text-ink">
                    Terdeteksi {items.length} notifikasi
                  </p>
                  <span className="text-[11px] text-muted tabular-nums">
                    {selectedItems.length} dipilih
                  </span>
                </div>

                <ul className="rounded-xl border border-line bg-bg divide-y divide-line overflow-hidden">
                  {items.map((item) => {
                    const sourceWallet = walletMap[item.walletId];
                    const insufficient =
                      (item.type === 'expense' || item.type === 'transfer') &&
                      sourceWallet &&
                      sourceWallet.balance < item.amount;

                    return (
                      <li key={item.tempId} className="p-3 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-center gap-2 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={item.selected}
                              onChange={(e) =>
                                updateItem(item.tempId, { selected: e.target.checked })
                              }
                              className="w-4 h-4 accent-accent rounded cursor-pointer"
                            />
                            <span
                              className={`text-sm font-bold tabular-nums ${
                                item.type === 'income'
                                  ? 'text-income'
                                  : item.type === 'expense'
                                    ? 'text-expense'
                                    : 'text-ink'
                              }`}
                            >
                              {formatSignedRupiah(item.amount, item.type)}
                            </span>
                          </label>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.isDuplicate && (
                              <span className="px-2 py-0.5 rounded-md bg-surface border border-line text-[10px] font-semibold text-muted">
                                Sudah tercatat
                              </span>
                            )}
                            {!item.walletDetected && (
                              <span className="px-2 py-0.5 rounded-md bg-surface border border-line text-[10px] font-semibold text-expense">
                                Cek dompet
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          <select
                            aria-label="Jenis transaksi terdeteksi"
                            value={item.type}
                            onChange={(e) =>
                              updateItem(item.tempId, { type: e.target.value })
                            }
                            className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-accent"
                          >
                            <option value="income">Uang Masuk</option>
                            <option value="expense">Uang Keluar</option>
                            <option value="transfer">Transfer</option>
                          </select>

                          <select
                            aria-label="Dompet terdeteksi"
                            value={item.walletId}
                            onChange={(e) =>
                              updateItem(item.tempId, {
                                walletId: e.target.value,
                                walletDetected: true,
                              })
                            }
                            className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-accent"
                          >
                            {wallets.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name}
                              </option>
                            ))}
                          </select>

                          {item.type === 'transfer' ? (
                            <select
                              aria-label="Dompet tujuan transfer"
                              value={item.toWalletId}
                              onChange={(e) =>
                                updateItem(item.tempId, { toWalletId: e.target.value })
                              }
                              className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-accent"
                            >
                              {wallets
                                .filter((w) => w.id !== item.walletId)
                                .map((w) => (
                                  <option key={w.id} value={w.id}>
                                    Ke {w.name}
                                  </option>
                                ))}
                            </select>
                          ) : (
                            <select
                              aria-label="Kategori terdeteksi"
                              value={item.category}
                              onChange={(e) =>
                                updateItem(item.tempId, { category: e.target.value })
                              }
                              className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-accent"
                            >
                              {CATEGORIES[item.type].map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <input
                          type="text"
                          aria-label="Catatan transaksi terdeteksi"
                          value={item.note}
                          onChange={(e) =>
                            updateItem(item.tempId, { note: e.target.value })
                          }
                          className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-accent"
                        />

                        {insufficient && item.selected && (
                          <p className="text-[11px] text-muted tabular-nums">
                            Saldo {sourceWallet.name} tercatat {formatRupiah(sourceWallet.balance)} (saldo akan berhenti di Rp 0, tidak minus).
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <button
              type="submit"
              disabled={selectedItems.length === 0}
              className="w-full min-h-12 rounded-xl bg-accent text-accent-ink text-sm font-semibold disabled:opacity-45 active:scale-[0.99] transition-transform cursor-pointer disabled:cursor-not-allowed"
            >
              {selectedItems.length > 0
                ? `Catat ${selectedItems.length} Transaksi`
                : 'Catat Transaksi'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-line bg-bg p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">Simpan otomatis dari link Pintasan</p>
                <p className="text-[11px] text-muted mt-0.5">
                  Langsung catat saat dibuka lewat link <code className="font-mono">?notif=</code>
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoSaveUrl}
                onClick={onToggleAutoSaveUrl}
                className={`shrink-0 w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                  autoSaveUrl ? 'bg-accent' : 'bg-line'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-surface transition-transform ${
                    autoSaveUrl ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div>
              <p className="font-semibold text-ink mb-1.5">Link target Pintasan iPhone</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  aria-label="Link target Pintasan iPhone"
                  value={shortcutUrlPrefix}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-[11px] font-mono text-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyShortcutLink}
                  className="shrink-0 min-h-10 px-3 rounded-xl bg-accent text-accent-ink font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5" strokeWidth={2.25} />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <span>Salin</span>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-bg divide-y divide-line overflow-hidden">
              <div className="p-3.5 space-y-1.5">
                <p className="font-bold text-ink">
                  1. Ketuk Belakang 2x untuk Push Notification (Home Screen)
                </p>
                <ol className="list-decimal pl-4 space-y-1 text-muted leading-relaxed">
                  <li>
                    Buka app <strong className="text-ink">Pintasan (Shortcuts)</strong> di iPhone, buat pintasan baru bernama <strong className="text-ink">Scan DOITVAN</strong>.
                  </li>
                  <li>
                    Tambahkan 4 aksi berurutan: <strong className="text-ink">Ambil Tangkapan Layar</strong> lalu <strong className="text-ink">Ekstrak Teks dari Gambar</strong> lalu <strong className="text-ink">Salin ke Papan Klip</strong> lalu <strong className="text-ink">Buka App (DOITVAN)</strong>.
                  </li>
                  <li>
                    Aktifkan di <strong className="text-ink">Pengaturan &gt; Aksesibilitas &gt; Sentuh &gt; Ketuk Bagian Belakang &gt; Ketuk Dua Kali</strong>. Saat notifikasi bank muncul atau di Pusat Notifikasi, ketuk belakang iPhone 2x lalu ketuk <strong className="text-ink">Baca Papan Klip</strong>.
                  </li>
                </ol>
              </div>

              <div className="p-3.5 space-y-1.5">
                <p className="font-bold text-ink">
                  2. Otomatis Penuh dari Email / SMS Bank
                </p>
                <ol className="list-decimal pl-4 space-y-1 text-muted leading-relaxed">
                  <li>
                    Di app <strong className="text-ink">Pintasan</strong>, buka tab <strong className="text-ink">Otomasi</strong>, ketuk <strong className="text-ink">+</strong>, pilih <strong className="text-ink">Email</strong> atau <strong className="text-ink">Pesan</strong>.
                  </li>
                  <li>
                    Isi pengirim/subjek <strong className="text-ink">BCA / SeaBank / Krom / ShopeePay</strong> dan pilih <strong className="text-ink">Jalankan Langsung</strong>.
                  </li>
                  <li>
                    Tambahkan aksi <strong className="text-ink">Encode URL</strong> (input: Isi Pesan) lalu aksi <strong className="text-ink">Buka URL</strong> dengan menggabungkan link di atas + hasil Encode URL.
                  </li>
                </ol>
              </div>
            </div>

            <p className="text-[11px] text-muted leading-relaxed">
              Catatan iOS: Safari dan ikon Home Screen menyimpan data lokal secara terpisah. Gunakan cara 1 bila memakai DOITVAN dari ikon Home Screen, atau cara 2 bila memakai Safari.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
