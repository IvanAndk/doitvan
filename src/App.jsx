import { useCallback, useEffect, useRef, useState } from 'react';
import { MoonIcon, SunIcon } from './components/Icons.jsx';
import { BottomNav } from './components/BottomNav.jsx';
import { TransactionSheet } from './components/TransactionSheet.jsx';
import { BalanceEditSheet } from './components/BalanceEditSheet.jsx';
import { AddWalletSheet } from './components/AddWalletSheet.jsx';
import { AddAssetSheet } from './components/AddAssetSheet.jsx';
import { AssetEditSheet } from './components/AssetEditSheet.jsx';
import { NotificationDetectSheet } from './components/NotificationDetectSheet.jsx';
import { HomeScreen } from './screens/HomeScreen.jsx';
import { HistoryScreen } from './screens/HistoryScreen.jsx';
import { CalendarScreen } from './screens/CalendarScreen.jsx';
import { ReportScreen } from './screens/ReportScreen.jsx';
import { useFinance } from './state/useFinance.js';
import { greeting } from './lib/format.js';
import {
  extractNotifParamFromSearch,
  parseNotifications,
} from './lib/notificationParser.js';

const THEME_KEY = 'doitvan:theme';
const HIDE_KEY = 'doitvan:hideBalance';
const AUTO_NOTIF_KEY = 'doitvan:autoSaveNotif';

const TAB_TITLES = {
  history: 'Riwayat Transaksi',
  calendar: 'Kalender',
  report: 'Laporan & Data',
};

function readInitialTheme() {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

function readInitialHide() {
  try {
    return localStorage.getItem(HIDE_KEY) === 'true';
  } catch {
    return false;
  }
}

function readInitialAutoSaveNotif() {
  try {
    const val = localStorage.getItem(AUTO_NOTIF_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const finance = useFinance();
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useState(readInitialTheme);
  const [hideBalance, setHideBalance] = useState(readInitialHide);
  const [sheetState, setSheetState] = useState({
    open: false,
    type: 'expense',
    walletId: undefined,
  });
  const [editWalletId, setEditWalletId] = useState(null);
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [addAssetOpen, setAddAssetOpen] = useState(false);
  const [editAssetId, setEditAssetId] = useState(null);
  const [notifSheet, setNotifSheet] = useState({ open: false, text: '' });
  const [autoSaveNotif, setAutoSaveNotif] = useState(readInitialAutoSaveNotif);
  const [autoDetectedBanner, setAutoDetectedBanner] = useState(null);
  const lastTriggerRef = useRef(null);
  const handledUrlNotifRef = useRef(false);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', isDark ? '#0E0E0C' : '#F3F1EC');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(HIDE_KEY, String(hideBalance));
    } catch {}
  }, [hideBalance]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_NOTIF_KEY, String(autoSaveNotif));
    } catch {}
  }, [autoSaveNotif]);

  // Strip ?notif= once on boot so reloads never duplicate transactions from iOS Shortcuts.
  useEffect(() => {
    if (handledUrlNotifRef.current || typeof window === 'undefined') return;
    const incomingText = extractNotifParamFromSearch(window.location.search);
    if (!incomingText.trim()) return;

    handledUrlNotifRef.current = true;
    const cleanUrl = `${window.location.pathname}${window.location.hash || ''}`;
    window.history.replaceState({}, '', cleanUrl);

    const parsed = parseNotifications(incomingText, {
      wallets: finance.wallets,
      fallbackWalletId: finance.wallets[0]?.id || 'bca',
      existingTransactions: finance.transactions,
    });

    const freshConfident = parsed.filter((it) => !it.isDuplicate && it.walletDetected);

    if (autoSaveNotif && freshConfident.length > 0 && freshConfident.length === parsed.length) {
      const payloads = freshConfident.map((it) => ({
        type: it.type,
        amount: it.amount,
        walletId: it.walletId,
        category: it.category,
        note: it.note,
        date: it.date,
        notifKey: it.notifKey,
      }));
      const saved = finance.addTransactions(payloads);
      const walletNames = Object.fromEntries(finance.wallets.map((w) => [w.id, w.name]));
      setAutoDetectedBanner({
        ids: saved.map((tx) => tx.id),
        items: saved.map((tx) => ({
          ...tx,
          walletName: walletNames[tx.walletId] || tx.walletId,
        })),
      });
      setActiveTab('home');
    } else {
      setNotifSheet({ open: true, text: incomingText });
    }
  }, [autoSaveNotif, finance]);

  const restoreTriggerFocus = useCallback(() => {
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const openSheet = useCallback((type, walletIdOrTrigger, maybeTrigger) => {
    const triggerEl =
      walletIdOrTrigger instanceof HTMLElement ? walletIdOrTrigger : maybeTrigger;
    const walletId =
      typeof walletIdOrTrigger === 'string' ? walletIdOrTrigger : undefined;

    if (triggerEl instanceof HTMLElement) {
      lastTriggerRef.current = triggerEl;
    }
    setSheetState({ open: true, type: type || 'expense', walletId });
  }, []);

  const closeSheet = useCallback(() => {
    setSheetState((prev) => ({ ...prev, open: false }));
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const openEditBalance = useCallback((wallet, triggerEl) => {
    if (triggerEl instanceof HTMLElement) lastTriggerRef.current = triggerEl;
    setEditWalletId(wallet.id);
  }, []);

  const closeEditBalance = useCallback(() => {
    setEditWalletId(null);
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const openAddWallet = useCallback((triggerEl) => {
    if (triggerEl instanceof HTMLElement) lastTriggerRef.current = triggerEl;
    setAddWalletOpen(true);
  }, []);

  const closeAddWallet = useCallback(() => {
    setAddWalletOpen(false);
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const openAddAsset = useCallback((triggerEl) => {
    if (triggerEl instanceof HTMLElement) lastTriggerRef.current = triggerEl;
    setAddAssetOpen(true);
  }, []);

  const closeAddAsset = useCallback(() => {
    setAddAssetOpen(false);
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const openEditAsset = useCallback((asset, triggerEl) => {
    if (triggerEl instanceof HTMLElement) lastTriggerRef.current = triggerEl;
    setEditAssetId(asset.id);
  }, []);

  const closeEditAsset = useCallback(() => {
    setEditAssetId(null);
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const openNotifDetect = useCallback((initialText = '', triggerEl) => {
    if (triggerEl instanceof HTMLElement) lastTriggerRef.current = triggerEl;
    setNotifSheet({ open: true, text: initialText });
  }, []);

  const closeNotifDetect = useCallback(() => {
    setNotifSheet((prev) => ({ ...prev, open: false }));
    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  const handleUndoAutoDetected = useCallback(() => {
    if (!autoDetectedBanner?.ids?.length) return;
    finance.removeTransactions(autoDetectedBanner.ids);
    setAutoDetectedBanner(null);
  }, [autoDetectedBanner, finance]);

  const editingWallet = editWalletId
    ? finance.wallets.find((w) => w.id === editWalletId) || null
    : null;

  const editingAsset = editAssetId
    ? finance.assets.find((a) => a.id === editAssetId) || null
    : null;

  const greetingText = greeting();

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <div className="mx-auto max-w-[440px] min-h-dvh px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[calc(112px+env(safe-area-inset-bottom))]">
        <header className="flex items-start justify-between gap-3 mb-5">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-accent">
              DOITVAN
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold text-ink leading-tight truncate">
              {activeTab === 'home' ? `${greetingText}, Ivan` : TAB_TITLES[activeTab]}
            </h1>
            <p className="mt-1 text-[11px] text-muted">
              Data tersimpan lokal di perangkat ini
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            className="shrink-0 w-11 h-11 rounded-full glass-btn flex items-center justify-center"
          >
            {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
        </header>

        <main>
          {activeTab === 'home' && (
            <HomeScreen
              totalBalance={finance.totalBalance}
              netWorth={finance.netWorth}
              wallets={finance.wallets}
              transactions={finance.transactions}
              income30={finance.income30}
              expense30={finance.expense30}
              todayExpense={finance.todayExpense}
              dailyAvgExpense30={finance.dailyAvgExpense30}
              assets={finance.assets}
              assetsSummary={finance.assetsSummary}
              hidden={hideBalance}
              onToggleHide={() => setHideBalance((prev) => !prev)}
              onQuickAction={openSheet}
              onEditWallet={openEditBalance}
              onAddWallet={openAddWallet}
              onAddAsset={openAddAsset}
              onEditAsset={openEditAsset}
              onOpenNotifDetect={openNotifDetect}
              onViewAllHistory={() => setActiveTab('history')}
              autoDetectedBanner={autoDetectedBanner}
              onUndoAutoDetected={handleUndoAutoDetected}
              onDismissAutoDetected={() => setAutoDetectedBanner(null)}
            />
          )}

          {activeTab === 'history' && (
            <HistoryScreen
              transactions={finance.transactions}
              wallets={finance.wallets}
              onResetTransactions={finance.resetTransactions}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarScreen transactions={finance.transactions} wallets={finance.wallets} />
          )}

          {activeTab === 'report' && (
            <ReportScreen
              income30={finance.income30}
              expense30={finance.expense30}
              expenseByCategory={finance.expenseByCategory}
              onResetTransactions={finance.resetTransactions}
              onResetBalances={finance.resetBalances}
              onResetAssets={finance.resetAssets}
              onReset={finance.resetData}
            />
          )}
        </main>
      </div>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} onAdd={openSheet} />

      <TransactionSheet
        open={sheetState.open}
        initialType={sheetState.type}
        initialWalletId={sheetState.walletId}
        wallets={finance.wallets}
        onClose={closeSheet}
        onSave={finance.addTransaction}
      />

      <BalanceEditSheet
        wallet={editingWallet}
        canDelete={finance.wallets.length > 1}
        onClose={closeEditBalance}
        onSave={finance.setWalletBalance}
        onDelete={finance.removeWallet}
      />

      <AddWalletSheet
        open={addWalletOpen}
        existingWallets={finance.wallets}
        onClose={closeAddWallet}
        onAdd={finance.addWallet}
      />

      <AddAssetSheet
        open={addAssetOpen}
        existingAssets={finance.assets}
        onClose={closeAddAsset}
        onAdd={finance.addAsset}
      />

      <AssetEditSheet
        asset={editingAsset}
        onClose={closeEditAsset}
        onSave={finance.updateAsset}
        onDelete={finance.removeAsset}
      />

      <NotificationDetectSheet
        open={notifSheet.open}
        initialText={notifSheet.text}
        wallets={finance.wallets}
        existingTransactions={finance.transactions}
        autoSaveUrl={autoSaveNotif}
        onToggleAutoSaveUrl={() => setAutoSaveNotif((prev) => !prev)}
        onClose={closeNotifDetect}
        onSaveBatch={finance.addTransactions}
      />
    </div>
  );
}
