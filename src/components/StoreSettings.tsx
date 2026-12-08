import React, { useState } from 'react';
import {
  Settings, Store, CheckCircle2, Sparkles, Calculator,
  MessageCircle, Save, RefreshCw
} from 'lucide-react';
import { OperationConfig, tiktokStoreService } from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

interface StoreSettingsProps {
  onConfigSaved?: (cfg: OperationConfig) => void;
}

const StoreSettings: React.FC<StoreSettingsProps> = ({ onConfigSaved }) => {
  const [form, setForm] = useState<OperationConfig>(() => tiktokStoreService.getOperationConfig());
  const [syncCatalog, setSyncCatalog] = useState(true);
  const [saved, setSaved] = useState(false);

  // Simulador rápido para leigo
  const [simPrice, setSimPrice] = useState(89.9);
  const [simCost, setSimCost] = useState(29);

  const simFees = (simPrice * ((form.defaultPlatformFeePct || 0) + (form.defaultAffiliatePct || 0))) / 100;
  const simProfit = simPrice - simCost - simFees - (form.packagingCostPerOrder || 0);
  const simMargin = simPrice > 0 ? (simProfit / simPrice) * 100 : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = form.tiktokHandle.trim()
      ? form.tiktokHandle.trim().startsWith('@')
        ? form.tiktokHandle.trim()
        : `@${form.tiktokHandle.trim()}`
      : '@minhaloja.br';

    const updated = tiktokStoreService.saveOperationConfig(
      { ...form, tiktokHandle: cleanHandle, onboardingCompleted: true },
      syncCatalog
    );
    setForm(updated);
    setSaved(true);
    onConfigSaved?.(updated);
    setTimeout(() => setSaved(false), 3000);
  };

  const waUpgradeHref = `https://wa.me/5511963384058?text=${encodeURIComponent(
    `Olá! Já configurei minha loja "${form.storeName}" (${form.tiktokHandle}) no App TikTok Shop OS e quero ativar / fazer upgrade do meu plano.`
  )}`;

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2">
          <Settings size={22} className="text-primary" /> Minha Operação (Configuração Automática)
        </h1>
        <p className="text-xs sm:text-sm th-muted mt-0.5">
          Preencha uma vez os dados e taxas da sua loja: o Caixa, os Produtos e o Lucro passam a calcular tudo sozinhos.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Form principal */}
        <div className="lg:col-span-2 th-card p-5 space-y-4">
          <div className="flex items-center gap-2 border-b th-border pb-3">
            <Store size={17} className="text-primary" />
            <h2 className="font-bold text-sm th-text">1. Dados da Loja & Taxas Padrão</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs th-muted font-semibold mb-1">Nome da sua Loja *</label>
              <input
                required
                className="th-input"
                value={form.storeName}
                onChange={e => setForm(f => ({ ...f, storeName: e.target.value }))}
                placeholder="Ex: Glow Store Brasil"
              />
            </div>
            <div>
              <label className="block text-xs th-muted font-semibold mb-1">@ da Loja no TikTok</label>
              <input
                className="th-input"
                value={form.tiktokHandle}
                onChange={e => setForm(f => ({ ...f, tiktokHandle: e.target.value }))}
                placeholder="@minhaloja"
              />
            </div>
            <div>
              <label className="block text-xs th-muted font-semibold mb-1">Seu Nome</label>
              <input
                className="th-input"
                value={form.ownerName}
                onChange={e => setForm(f => ({ ...f, ownerName: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-xs th-muted font-semibold mb-1">WhatsApp da Operação</label>
              <input
                className="th-input"
                value={form.whatsapp}
                onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                placeholder="(11) 99999-8888"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t th-border">
            <div>
              <label className="block text-[11px] th-muted font-semibold mb-1">Taxa TikTok (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className="th-input text-sm"
                value={form.defaultPlatformFeePct}
                onChange={e =>
                  setForm(f => ({ ...f, defaultPlatformFeePct: parseFloat(e.target.value) || 0 }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] th-muted font-semibold mb-1">Afiliado (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className="th-input text-sm"
                value={form.defaultAffiliatePct}
                onChange={e =>
                  setForm(f => ({ ...f, defaultAffiliatePct: parseFloat(e.target.value) || 0 }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] th-muted font-semibold mb-1">Embalagem/Ped. R$</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className="th-input text-sm"
                value={form.packagingCostPerOrder}
                onChange={e =>
                  setForm(f => ({ ...f, packagingCostPerOrder: parseFloat(e.target.value) || 0 }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] th-muted font-semibold mb-1">Meta Lucro/Mês R$</label>
              <input
                type="number"
                step="500"
                min="0"
                className="th-input text-sm"
                value={form.monthlyProfitGoal}
                onChange={e =>
                  setForm(f => ({ ...f, monthlyProfitGoal: parseFloat(e.target.value) || 0 }))
                }
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl th-surface2 border th-border cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={syncCatalog}
              onChange={e => setSyncCatalog(e.target.checked)}
              className="accent-[#fe2c55] w-4 h-4"
            />
            <span className="th-text font-medium flex items-center gap-1.5">
              <RefreshCw size={13} className="text-primary" />
              Atualizar automaticamente a Taxa TikTok e Comissão em todos os produtos do catálogo
            </span>
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            {saved ? (
              <span className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 size={15} /> Operação salva e sincronizada!
              </span>
            ) : (
              <span className="text-[11px] th-muted">Salvo direto no seu dispositivo</span>
            )}
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all"
            >
              <Save size={15} /> Salvar Operação
            </button>
          </div>
        </div>

        {/* Coluna direita: Simulador de Lucro ao Vivo + Plano */}
        <div className="space-y-4">
          <div className="th-card p-5 space-y-3 border-t-4 border-t-emerald-500">
            <div className="flex items-center gap-2">
              <Calculator size={16} className="text-emerald-500" />
              <h3 className="font-bold text-sm th-text">Simulador de Lucro Real</h3>
            </div>
            <p className="text-[11px] th-muted">
              Veja na prática quanto sobra em 1 pedido usando as taxas que você configurou:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] th-muted font-semibold mb-1">Preço Venda (R$)</label>
                <input
                  type="number"
                  step="1"
                  className="th-input text-xs py-1.5"
                  value={simPrice}
                  onChange={e => setSimPrice(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="block text-[10px] th-muted font-semibold mb-1">Custo Produto (R$)</label>
                <input
                  type="number"
                  step="1"
                  className="th-input text-xs py-1.5"
                  value={simCost}
                  onChange={e => setSimCost(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1 text-xs">
              <div className="flex justify-between th-muted">
                <span>Taxas ({form.defaultPlatformFeePct + form.defaultAffiliatePct}%) + Emb.:</span>
                <span className="text-rose-400">− {fmt(simFees + (form.packagingCostPerOrder || 0))}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-emerald-500 pt-1">
                <span>Sobra no seu bolso:</span>
                <span>{fmt(simProfit)} ({simMargin.toFixed(0)}%)</span>
              </div>
            </div>
          </div>

          <div className="th-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-primary" />
              <h3 className="font-bold text-sm th-text">Seu Plano</h3>
            </div>
            <p className="text-xs font-semibold text-primary">{form.planName}</p>
            <p className="text-[11px] th-muted leading-relaxed">
              Quer ativar sua conta oficial na nuvem ou migrar para o Plano Completo com ERP Financeiro e DRE?
            </p>
            <a
              href={waUpgradeHref}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
            >
              <MessageCircle size={14} /> Ativar / Falar no WhatsApp
            </a>
          </div>
        </div>
      </form>
    </div>
  );
};

export default StoreSettings;
