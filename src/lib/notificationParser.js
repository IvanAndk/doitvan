import { toISODate } from './format.js';

const BUILTIN_WALLET_ALIASES = {
  bca: ['mybca', 'bca\\s*mobile', 'klikbca', 'm-bca', 'bank\\s*central\\s*asia', 'bca'],
  seabank: ['seabank', 'sea\\s*bank'],
  krom: ['krom\\s*bank', 'krom'],
  shopeepay: ['shopeepay', 'shopee\\s*pay', 'spay'],
  gopay: ['gopay', 'go\\s*pay', 'gojek'],
  ovo: ['ovo'],
  dana: ['dana'],
  mandiri: ['livin', 'bank\\s*mandiri', 'mandiri'],
  bri: ['brimo', 'bank\\s*bri', 'bri'],
  bni: ['wondr', 'bank\\s*bni', 'bni'],
  jago: ['bank\\s*jago', 'jago'],
  blu: ['blu\\s*by\\s*bca', 'blu'],
};

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildWalletPatterns(wallets) {
  if (!Array.isArray(wallets) || wallets.length === 0) {
    return [
      { id: 'bca', kind: 'Bank', regex: /\b(mybca|bca\s*mobile|klikbca|m-bca|bank\s*central\s*asia|bca)\b/i },
      { id: 'seabank', kind: 'Bank Digital', regex: /\b(seabank|sea\s*bank)\b/i },
      { id: 'krom', kind: 'Bank Digital', regex: /\b(krom\s*bank|krom)\b/i },
      { id: 'shopeepay', kind: 'E-Wallet', regex: /\b(shopeepay|shopee\s*pay|spay)\b/i },
    ];
  }

  return wallets.map((w) => {
    const lowerName = String(w.name || '').toLowerCase().trim();
    const lowerId = String(w.id || '').toLowerCase().trim();
    const tokens = new Set();

    if (lowerName) {
      tokens.add(escapeRegex(lowerName).replace(/\s+/g, '\\s*'));
    }

    for (const [key, aliases] of Object.entries(BUILTIN_WALLET_ALIASES)) {
      if (lowerId === key || lowerName === key || lowerName.includes(key)) {
        for (const a of aliases) tokens.add(a);
      }
    }

    const pattern = Array.from(tokens).filter(Boolean).join('|') || escapeRegex(w.id);
    return {
      id: w.id,
      kind: w.kind,
      regex: new RegExp(`\\b(${pattern})\\b`, 'i'),
    };
  });
}

const APP_HEADER_LINE_REGEX =
  /^\s*(mybca|bca\s*mobile|klikbca|bca|seabank|sea\s*bank|krom(?:\s*bank)?|shopeepay|shopee\s*pay|gopay|ovo|dana|livin(?:'?\s*by\s*mandiri)?|mandiri|brimo|bri|wondr|bni|bank\s*jago|jago|blu)\b/i;

const BALANCE_TAIL_LINE_REGEX =
  /^\s*(sisa\s+saldo|saldo\s+akhir|saldo\s+anda|saldo\s+tersedia|saldo\s+saat\s+ini)\b/i;

const CURRENCY_TOKEN_REGEX = /(?:rp\.?|idr)\s*([0-9][0-9.,]*)(?:,-)?/gi;

function parseCurrencyValue(rawNumber) {
  let cleaned = String(rawNumber || '').trim().replace(/[,-]+$/, '');
  if (!cleaned) return 0;

  // Handle decimal cents: e.g. "150.000,00" or "1,250,000.00" or "50000.00"
  if (/,[0-9]{1,2}$/.test(cleaned) && cleaned.includes('.')) {
    cleaned = cleaned.replace(/,[0-9]{1,2}$/, '');
  } else if (/,[0-9]{1,2}$/.test(cleaned) && !/,[0-9]{3}$/.test(cleaned)) {
    cleaned = cleaned.replace(/,[0-9]{1,2}$/, '');
  } else if (/\.[0-9]{1,2}$/.test(cleaned) && (cleaned.includes(',') || !/\.[0-9]{3}/.test(cleaned))) {
    cleaned = cleaned.replace(/\.[0-9]{1,2}$/, '');
  }

  const digits = cleaned.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

function extractTransactionAmounts(text) {
  // Mask out "sisa saldo Rp ..." phrases first so remaining balance is not treated as tx amount.
  const withoutBalance = text.replace(
    /(?:sisa\s+saldo|saldo\s+akhir|saldo\s+anda|saldo\s+tersedia|saldo\s+saat\s+ini)\s*:?\s*(?:rp\.?|idr)\s*[0-9][0-9.,]*(?:,-)?/gi,
    ' '
  );

  const amounts = [];
  let match;
  CURRENCY_TOKEN_REGEX.lastIndex = 0;
  while ((match = CURRENCY_TOKEN_REGEX.exec(withoutBalance)) !== null) {
    const val = parseCurrencyValue(match[1]);
    if (val > 0) amounts.push(val);
  }

  if (amounts.length > 0) return amounts;

  // Fallback if the text only had an unlabeled or differently worded Rp/IDR token
  CURRENCY_TOKEN_REGEX.lastIndex = 0;
  while ((match = CURRENCY_TOKEN_REGEX.exec(text)) !== null) {
    const val = parseCurrencyValue(match[1]);
    if (val > 0) amounts.push(val);
  }
  return amounts;
}

function detectWallet(text, walletPatterns, fallbackWalletId = 'bca') {
  const tokenUnion = walletPatterns
    .map((w) => w.regex.source.replace(/^\\b\(|\)\\b$/g, ''))
    .join('|');
  const counterpartyRegex = tokenUnion
    ? new RegExp(
        `\\b(?:transfer\\s+ke|ditransfer\\s+ke|kirim\\s+ke|ke\\s+rekening|dari\\s+rekening|top\\s*up|isi\\s+saldo)\\s+(${tokenUnion})\\b`,
        'gi'
      )
    : null;

  const strippedCounterparty = counterpartyRegex
    ? text.replace(counterpartyRegex, (full) => (/rekening/i.test(full) ? full : ' '))
    : text;

  let best = null;
  let bestIndex = Infinity;

  for (const candidate of [strippedCounterparty, text]) {
    for (const w of walletPatterns) {
      const m = w.regex.exec(candidate);
      if (m && m.index < bestIndex) {
        bestIndex = m.index;
        best = w;
      }
    }
    if (best) {
      return { walletId: best.id, walletKind: best.kind, walletDetected: true };
    }
  }

  return { walletId: fallbackWalletId, walletKind: '', walletDetected: false };
}

function detectDirection(text, walletId, walletKind = '') {
  const lower = text.toLowerCase();
  const isEwallet =
    walletKind === 'E-Wallet' ||
    ['shopeepay', 'gopay', 'ovo', 'dana'].includes(walletId);

  // E-wallet top-up notification coming from the e-wallet itself means balance increased.
  if (
    isEwallet &&
    /\b(isi\s+saldo|top\s*up)\b/.test(lower) &&
    !/\b(gagal|ditolak)\b/.test(lower)
  ) {
    return 'income';
  }

  const strongIncome =
    /(?:\+\s*(?:rp|idr))|\b(uang\s+masuk|dana\s+masuk|saldo\s+masuk|transfer\s+masuk|menerima|berhasil\s+diterima|kamu\s+terima|terima\s+transfer|terima\s+uang|terima\s+dana|dikreditkan|kredit|bunga\s+tabungan|bunga\s+deposito|cashback|refund|pengembalian\s+dana|pencairan|gaji)\b|\bcr\b/i;

  const strongExpense =
    /(?:[-−]\s*(?:rp|idr))|\b(uang\s+keluar|dana\s+keluar|transfer\s+keluar|pembayaran|bayar|qris|pembelian|tarik\s+tunai|penarikan|biaya\s+admin|autodebet|didebit|debit|top\s*up|isi\s+ulang|belanja|kirim\s+uang|kirim\s+dana|transfer\s+ke|ditransfer\s+ke)\b|\bdb\b/i;

  const hasIncome = strongIncome.test(text);
  const hasExpense = strongExpense.test(text);

  if (hasIncome && !hasExpense) return 'income';
  if (hasExpense && !hasIncome) return 'expense';

  if (hasIncome && hasExpense) {
    const incIdx = text.search(strongIncome);
    const expIdx = text.search(strongExpense);
    return incIdx <= expIdx ? 'income' : 'expense';
  }

  // Fallback heuristics: "dari <someone>" vs "ke <someone>"
  if (/\bdari\s+[a-z]/i.test(lower) && !/\bke\s+[a-z]/i.test(lower)) {
    return 'income';
  }

  return 'expense';
}

function inferCategory(text, type) {
  const lower = text.toLowerCase();
  if (type === 'income') {
    if (/\b(gaji|payroll|salary)\b/.test(lower)) return 'Gaji';
    if (/\b(freelance|proyek|invoice|klien)\b/.test(lower)) return 'Freelance';
    if (/\b(bonus|thr|cashback|bunga|hadiah|reward)\b/.test(lower)) return 'Bonus';
    return 'Lainnya';
  }

  if (
    /\b(kopi|coffee|fore|kenangan|janji\s*jiwa|starbucks|resto|warung|warteg|makan|gofood|shopeefood|grabfood|cafe|kfc|mcd|hokben|bakmi|ayam|nasi|bakery|roti)\b/.test(
      lower
    )
  ) {
    return 'Makan';
  }

  if (
    /\b(gojek|goride|gocar|grab|maxim|bluebird|taksi|krl|mrt|lrt|transjakarta|kereta|tiket|parkir|spbu|pertamina|shell|bensin|tol|flazz|e-money)\b/.test(
      lower
    )
  ) {
    return 'Transport';
  }

  if (
    /\b(pln|listrik|token|pdam|air|indihome|biznet|firstmedia|wifi|internet|telkomsel|indosat|xl|tri|smartfren|pulsa|paket\s*data|bpjs|tagihan|cicilan|asuransi|pajak)\b/.test(
      lower
    )
  ) {
    return 'Tagihan';
  }

  if (
    /\b(netflix|spotify|youtube|apple|icloud|disney|vidio|bioskop|xxi|cgv|cinema|game|steam|playstation|hiburan)\b/.test(
      lower
    )
  ) {
    return 'Hiburan';
  }

  if (
    /\b(alfamart|indomaret|superindo|hypermart|familymart|lawson|circle\s*k|shopee|tokopedia|tiktok|lazada|blibli|unilever|uniqlo|miniso|belanja|qris|merchant)\b/.test(
      lower
    )
  ) {
    return 'Belanja';
  }

  return 'Lainnya';
}

function extractNote(text, type) {
  const oneLine = text
    .replace(/\s+/g, ' ')
    .replace(/^(mybca|bca\s*mobile|klikbca|bca|seabank|sea\s*bank|krom(?:\s*bank)?|shopeepay|shopee\s*pay)\s*([·:|-]\s*(?:\d+\s*[mdj]\s*lalu|baru\s*saja|sekarang|\d{1,2}:\d{2})?\s*)?/i, '')
    .replace(
      /\s*(?:sisa\s+saldo|saldo\s+akhir|saldo\s+anda|saldo\s+tersedia).*$/i,
      ''
    )
    .trim();

  // Try extracting clean merchant / counterparty phrase
  const merchantMatch =
    type === 'income'
      ? /\bdari\s+([A-Za-z0-9 .,&'-]{2,40}?)(?:\s+(?:berhasil|pada|sebesar|senilai|ke\s+rekening|dengan|ref|\d{2}\/\d{2})|[.!]|$)/i.exec(
          oneLine
        )
      : /\b(?:di|ke|kepada|merchant)\s+([A-Za-z0-9 .,&'-]{2,40}?)(?:\s+(?:berhasil|sukses|pada|sebesar|senilai|dengan|ref|\d{2}\/\d{2})|[.!]|$)/i.exec(
          oneLine
        );

  if (merchantMatch && merchantMatch[1]) {
    const target = merchantMatch[1].trim();
    const prefix =
      /\bqris\b/i.test(oneLine) && type === 'expense'
        ? 'QRIS '
        : type === 'income'
          ? 'Dari '
          : 'Ke ';
    return `${prefix}${target}`.slice(0, 64);
  }

  return oneLine.slice(0, 64) || 'Deteksi notifikasi';
}

function makeFingerprint(walletId, type, amount, rawText) {
  const normalized = rawText
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) | 0;
  }
  return `nf-${walletId}-${type}-${amount}-${Math.abs(hash).toString(36)}`;
}

function splitNotificationBlocks(rawText) {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks = [];
  let current = [];
  let currentHasAmount = false;

  for (const line of lines) {
    // Ignore iOS status bar / Notification Center noise lines when buffer is empty
    if (
      current.length === 0 &&
      (/^(\d{1,2}:\d{2}|pusat\s+notifikasi|notification\s+center)$/i.test(line))
    ) {
      continue;
    }

    const isHeaderLine = APP_HEADER_LINE_REGEX.test(line);
    const isBalanceTail = BALANCE_TAIL_LINE_REGEX.test(line);
    const lineHasAmount = !isBalanceTail && extractTransactionAmounts(line).length > 0;

    if (current.length > 0 && currentHasAmount && (isHeaderLine || lineHasAmount)) {
      blocks.push(current.join('\n'));
      current = [line];
      currentHasAmount = lineHasAmount;
    } else if (current.length > 0 && !currentHasAmount && isHeaderLine && extractTransactionAmounts(current.join('\n')).length === 0) {
      // Previous lines were just noise headers without amounts; start fresh from this app header
      current = [line];
      currentHasAmount = lineHasAmount;
    } else {
      current.push(line);
      if (lineHasAmount) currentHasAmount = true;
    }
  }

  if (current.length > 0) {
    blocks.push(current.join('\n'));
  }

  return blocks;
}

export function parseNotifications(rawText, options = {}) {
  const {
    wallets = null,
    fallbackWalletId = wallets?.[0]?.id || 'bca',
    existingTransactions = [],
    todayISO = toISODate(new Date()),
  } = options;

  const trimmed = String(rawText || '').trim();
  if (!trimmed) return [];

  const walletPatterns = buildWalletPatterns(wallets);

  // Skip failed / OTP-only notifications so failed payments or OTP codes never alter balance
  const existingKeys = new Set(
    existingTransactions.map((tx) => tx.notifKey).filter(Boolean)
  );

  const blocks = splitNotificationBlocks(trimmed);
  const results = [];

  for (const block of blocks) {
    if (/\b(kode\s*otp|jangan\s*berikan\s*otp|transaksi\s*gagal|pembayaran\s*gagal)\b/i.test(block)) {
      continue;
    }

    const amounts = extractTransactionAmounts(block);
    if (amounts.length === 0) continue;

    const amount = amounts[0];
    const { walletId, walletKind, walletDetected } = detectWallet(
      block,
      walletPatterns,
      fallbackWalletId
    );
    const type = detectDirection(block, walletId, walletKind);
    const category = inferCategory(block, type);
    const note = extractNote(block, type);
    const notifKey = makeFingerprint(walletId, type, amount, block);

    const duplicateByHash = existingKeys.has(notifKey);
    const duplicateBySameToday = existingTransactions.some(
      (tx) =>
        tx.date === todayISO &&
        tx.walletId === walletId &&
        tx.type === type &&
        tx.amount === amount &&
        tx.note === note
    );

    results.push({
      tempId: `${notifKey}-${results.length}`,
      type,
      amount,
      walletId,
      toWalletId: walletId === 'bca' ? 'seabank' : 'bca',
      walletDetected,
      category,
      note,
      date: todayISO,
      notifKey,
      isDuplicate: duplicateByHash || duplicateBySameToday,
      raw: block,
    });
  }

  return results;
}

export function extractNotifParamFromSearch(search) {
  if (!search || search.length <= 1) return '';
  const query = search.startsWith('?') ? search.slice(1) : search;

  // Support raw unencoded '&' or '+' when ?notif= is the leading query parameter from iOS Shortcuts
  for (const prefix of ['notif=', 'text=']) {
    if (query.startsWith(prefix)) {
      const rawVal = query.slice(prefix.length);
      try {
        return decodeURIComponent(rawVal.replace(/\+/g, '%2B').replace(/%20/g, ' '));
      } catch {
        try {
          return decodeURIComponent(rawVal);
        } catch {
          return rawVal;
        }
      }
    }
  }

  const params = new URLSearchParams(query);
  return params.get('notif') || params.get('text') || '';
}

export const SAMPLE_NOTIFICATION_TEXT = `myBCA · Baru saja
Pembayaran QRIS Rp 38.000,00 di FORE COFFEE berhasil.

SeaBank · 5m lalu
Kamu menerima transfer Rp 250.000 dari ANDI WIJAYA.`;
