import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Package, ClipboardList,
  Warehouse, Download, RotateCcw, Smartphone, X, Users, ArrowLeft, Settings, PlayCircle
} from 'lucide-react';
import StoreDashboard from './StoreDashboard';
import StorePDV from './StorePDV';
import StoreProducts from './StoreProducts';
import StoreOrders from './StoreOrders';
import StoreInventory from './StoreInventory';
import StoreCRM from './StoreCRM';
import StoreSettings from './StoreSettings';
import DemoTutorial, { TUTORIAL_STEPS } from './DemoTutorial';
import ThemeToggle from './ThemeToggle';
import { OperationConfig, tiktokStoreService } from '../services/tiktokStoreService';

export type StoreView = 'dashboard' | 'pdv' | 'products' | 'orders' | 'inventory' | 'crm' | 'settings';

const NAV: { id: StoreView; label: string; shortLabel: string; Icon: any }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Início', Icon: LayoutDashboard },
  { id: 'pdv', label: 'Caixa / Live', shortLabel: 'Caixa', Icon: ShoppingCart },
  { id: 'products', label: 'Produtos', shortLabel: 'Prod.', Icon: Package },
  { id: 'orders', label: 'Pedidos', shortLabel: 'Pedidos', Icon: ClipboardList },
  { id: 'inventory', label: 'Estoque', shortLabel: 'Estoque', Icon: Warehouse },
  { id: 'crm', label: 'CRM Leads', shortLabel: 'CRM', Icon: Users },
];

interface StoreShellProps {
  onBackToLanding?: () => void;
}

const StoreShell: React.FC<StoreShellProps> = ({ onBackToLanding }) => {
  const [view, setView] = useState<StoreView>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const [opConfig, setOpConfig] = useState<OperationConfig>(() => tiktokStoreService.getOperationConfig());
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  // Tutorial interativo funcional
  const [tutorialDoneIds, setTutorialDoneIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sm_tiktok_tutorial_done_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const cfg = tiktokStoreService.getOperationConfig();
    return cfg.onboardingCompleted ? ['dashboard', 'settings'] : ['dashboard'];
  });
  const [tutorialCollapsed, setTutorialCollapsed] = useState(false);
  const [tutorialHidden, setTutorialHidden] = useState(false);

  const markTutorialDone = (id: string) => {
    setTutorialDoneIds(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem('sm_tiktok_tutorial_done_v1', JSON.stringify(next));
      return next;
    });
  };

  const handleNavigateView = (nextView: StoreView) => {
    setView(nextView);
    if (nextView === 'inventory') {
      markTutorialDone('inventory');
    }
  };

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      setShowInstallHelp(true);
    }
  };

  const handleResetDemo = () => {
    if (!confirm('Restaurar dados iniciais de demonstração do TikTok Shop?')) return;
    tiktokStoreService.resetDemo();
    setOpConfig(tiktokStoreService.getOperationConfig());
    const resetDone = ['dashboard'];
    setTutorialDoneIds(resetDone);
    localStorage.setItem('sm_tiktok_tutorial_done_v1', JSON.stringify(resetDone));
    setTutorialHidden(false);
    setTutorialCollapsed(false);
    setRefreshKey(k => k + 1);
  };

  const VIEWS: Record<StoreView, React.ReactNode> = {
    dashboard: <StoreDashboard key={`dash-${refreshKey}`} onNavigate={handleNavigateView} />,
    pdv: (
      <StorePDV
        key={`pdv-${refreshKey}`}
        onOrderCreated={() => {
          markTutorialDone('pdv');
        }}
      />
    ),
    products: <StoreProducts key={`prod-${refreshKey}`} />,
    orders: <StoreOrders key={`ord-${refreshKey}`} />,
    inventory: <StoreInventory key={`inv-${refreshKey}`} />,
    crm: (
      <StoreCRM
        key={`crm-${refreshKey}`}
        onLeadAction={() => {
          markTutorialDone('crm');
        }}
      />
    ),
    settings: (
      <StoreSettings
        key={`set-${refreshKey}`}
        onConfigSaved={cfg => {
          setOpConfig(cfg);
          markTutorialDone('settings');
          setRefreshKey(k => k + 1);
        }}
      />
    ),
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row th-bg th-text">
      {/* Desktop PC Sidebar */}
      <aside className="hidden md:flex w-60 flex-shrink-0 th-sidebar flex-col justify-between py-5 px-3 sticky top-0 h-screen">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-3 px-2 mb-6">
            <img
              src="./icon.svg"
              alt="TikTok Shop OS"
              className="w-10 h-10 rounded-xl shadow-md flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-extrabold th-text tracking-tight truncate">{opConfig.storeName}</p>
              <p className="text-[11px] font-semibold text-primary truncate">{opConfig.tiktokHandle}</p>
            </div>
          </div>

          <div className="px-2 mb-2">
            <p className="text-[10px] font-bold th-muted tracking-widest uppercase">Gestão da Loja</p>
          </div>

          <nav className="space-y-1">
            {NAV.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => handleNavigateView(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  view === id
                    ? 'nav-active font-bold'
                    : 'th-muted hover:text-primary hover:bg-primary/5 font-medium'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}

            <button
              onClick={() => handleNavigateView('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                view === 'settings'
                  ? 'nav-active font-bold'
                  : 'th-muted hover:text-primary hover:bg-primary/5 font-medium'
              }`}
            >
              <Settings size={16} />
              <span>Minha Operação</span>
            </button>
          </nav>
        </div>

        {/* Bottom PC Actions */}
        <div className="space-y-2 pt-4 border-t th-border px-1">
          {tutorialHidden && (
            <button
              onClick={() => {
                setTutorialHidden(false);
                setTutorialCollapsed(false);
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
            >
              <PlayCircle size={13} /> Abrir Tutorial ({tutorialDoneIds.length}/{TUTORIAL_STEPS.length})
            </button>
          )}
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border th-border th-surface2 text-xs font-semibold th-muted hover:text-primary transition-colors"
            >
              <ArrowLeft size={13} /> Página do Produto
            </button>
          )}
          <button
            onClick={handleInstallClick}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl tiktok-pill text-xs font-bold th-text hover:border-primary/60 transition-all"
          >
            <Download size={14} className="text-primary" /> Instalar como App
          </button>

          <div className="flex items-center justify-between gap-2">
            <ThemeToggle />
            <button
              onClick={handleResetDemo}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border th-border th-surface2 text-xs th-muted hover:text-primary transition-colors"
              title="Restaurar dados iniciais da demonstração"
            >
              <RotateCcw size={13} /> Resetar
            </button>
          </div>

          <div className="flex items-center gap-2 pt-2 px-1">
            <img src="./logo.jpg" alt="Solution Math" className="w-6 h-6 rounded-md object-cover border th-border" />
            <span className="text-[10px] th-muted font-semibold truncate">Solution Math OS</span>
          </div>
        </div>
      </aside>

      {/* Mobile App Top Bar */}
      <header className="md:hidden sticky top-0 z-30 th-topbar px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="p-1.5 rounded-lg border th-border th-surface2 th-muted"
              title="Voltar para Página do Produto"
            >
              <ArrowLeft size={14} />
            </button>
          )}
          <img src="./icon.svg" alt="TikTok Shop OS" className="w-8 h-8 rounded-lg flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-extrabold th-text leading-tight truncate">{opConfig.storeName}</p>
            <p className="text-[10px] text-primary font-semibold truncate">{opConfig.tiktokHandle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {tutorialHidden && (
            <button
              onClick={() => {
                setTutorialHidden(false);
                setTutorialCollapsed(false);
              }}
              className="p-1.5 rounded-xl bg-primary/15 text-primary border border-primary/30"
              title="Abrir Tutorial"
            >
              <PlayCircle size={14} />
            </button>
          )}
          <button
            onClick={() => handleNavigateView('settings')}
            className={`p-1.5 rounded-xl border ${
              view === 'settings' ? 'border-primary text-primary bg-primary/10' : 'th-border th-surface2 th-muted'
            }`}
            title="Configurar Minha Operação"
          >
            <Settings size={14} />
          </button>
          <button
            onClick={handleInstallClick}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl tiktok-pill text-[11px] font-bold th-text"
            title="Instalar Aplicativo"
          >
            <Smartphone size={13} className="text-primary" />
            <span>App</span>
          </button>
          <button
            onClick={handleResetDemo}
            className="p-1.5 rounded-xl border th-border th-surface2 th-muted"
            title="Restaurar demonstração"
          >
            <RotateCcw size={14} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-3.5 sm:p-6 pb-24 md:pb-6 md:h-screen md:overflow-y-auto">
        <div className="max-w-7xl mx-auto h-full">
          <DemoTutorial
            currentView={view}
            completedIds={tutorialDoneIds}
            collapsed={tutorialCollapsed}
            hidden={tutorialHidden}
            onToggleCollapse={() => setTutorialCollapsed(c => !c)}
            onHide={() => setTutorialHidden(true)}
            onGoToStep={step => handleNavigateView(step.view)}
            onMarkDone={markTutorialDone}
            onBackToOffer={onBackToLanding}
          />
          {VIEWS[view]}
        </div>
      </main>

      {/* Mobile App Bottom Tab Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 th-surface border-t th-border safe-bottom grid grid-cols-6 px-1 pt-1.5 pb-1.5 shadow-2xl">
        {NAV.map(({ id, shortLabel, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => handleNavigateView(id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all ${
                active ? 'text-primary font-bold' : 'th-muted'
              }`}
            >
              <div className={`p-1 rounded-lg ${active ? 'bg-primary/15' : ''}`}>
                <Icon size={18} />
              </div>
              <span className="text-[10px] leading-tight">{shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* PWA Install Guide Modal */}
      {showInstallHelp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="th-card w-full max-w-sm shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b th-border pb-3">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-primary" />
                <h3 className="font-bold th-text text-sm">Instalar como Aplicativo</h3>
              </div>
              <button onClick={() => setShowInstallHelp(false)} className="th-muted hover:text-rose-500">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-xs th-muted leading-relaxed">
              <div className="p-3 rounded-xl th-surface2">
                <p className="font-bold th-text mb-1">📱 Android (Chrome):</p>
                <p>Toque no menu <strong>⋮</strong> no canto superior direito e selecione <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>.</p>
              </div>
              <div className="p-3 rounded-xl th-surface2">
                <p className="font-bold th-text mb-1">🍎 iPhone / iPad (Safari):</p>
                <p>Toque no botão <strong>Compartilhar</strong> (quadrado com seta) e escolha <strong>&ldquo;Adicionar à Tela de Início&rdquo;</strong>.</p>
              </div>
              <div className="p-3 rounded-xl th-surface2">
                <p className="font-bold th-text mb-1">💻 PC (Chrome / Edge):</p>
                <p>Clique no ícone de <strong>Instalar</strong> na barra de endereço do navegador para abrir em janela própria de aplicativo.</p>
              </div>
            </div>
            <button
              onClick={() => setShowInstallHelp(false)}
              className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreShell;
