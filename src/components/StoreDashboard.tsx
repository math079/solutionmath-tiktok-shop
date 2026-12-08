import React, { useEffect, useState } from 'react';
import {
  ShoppingBag, TrendingUp, DollarSign, ShoppingCart,
  AlertTriangle, Award, Package, Radio, Sparkles, ArrowRight, Settings, Target
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DashData, tiktokStoreService } from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

interface StoreDashboardProps {
  onNavigate?: (view: 'dashboard' | 'pdv' | 'products' | 'orders' | 'inventory' | 'crm' | 'settings') => void;
}

const KPI = ({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  sub?: string;
  color: string;
}) => (
  <div className="th-card p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={19} className="text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-[11px] th-muted font-semibold uppercase tracking-wide mb-0.5 truncate">{label}</p>
      <p className="text-lg sm:text-xl font-bold th-text truncate">{value}</p>
      {sub && <p className="text-[11px] th-muted mt-0.5 truncate">{sub}</p>}
    </div>
  </div>
);

const CHANNEL_COLORS: Record<string, string> = {
  'Live Shop': '#fe2c55',
  'Vídeo Curto': '#25f4ee',
  'Afiliado': '#8b5cf6',
  'Vitrine': '#10b981',
};

const StoreDashboard: React.FC<StoreDashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashData | null>(null);
  const [opConfig, setOpConfig] = useState(() => tiktokStoreService.getOperationConfig());

  const load = () => {
    setData(tiktokStoreService.getDashboard());
    setOpConfig(tiktokStoreService.getOperationConfig());
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  if (!data) return null;

  const todayFormatted = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const chartData = data.topProducts.map(p => ({
    name: p.name.length > 16 ? p.name.slice(0, 16) + '…' : p.name,
    vendas: p.total_sold,
  }));

  const maxChannel = Math.max(1, ...data.byChannel.map(c => c.total));
  const goal = opConfig.monthlyProfitGoal || 15000;
  const goalPct = Math.min(100, (data.netProfitMonth / goal) * 100);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Banner rápido de Setup se ainda não configurou a própria loja */}
      {!opConfig.onboardingCompleted && onNavigate && (
        <div className="th-card p-4 border-l-4 border-l-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3 tiktok-pill">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold th-text">
              Personalize com os dados da sua loja em 30 segundos!
            </p>
            <p className="text-[11px] th-muted">
              Coloque o nome da sua loja, @, taxa do TikTok e comissão de afiliados para o sistema calcular tudo automático.
            </p>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold flex-shrink-0 hover:bg-primary/90"
          >
            <Settings size={14} /> Configurar Minha Loja
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tiktok-pill text-primary">
              <Radio size={11} className="animate-pulse" /> {opConfig.tiktokHandle}
            </span>
            <span className="text-[11px] text-emerald-500 font-semibold">● Sincronizado</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2">
            <ShoppingBag size={22} className="text-primary" /> {opConfig.storeName}
          </h1>
          <p className="text-xs sm:text-sm th-muted mt-0.5">
            {todayFormatted} — Taxas: {opConfig.defaultPlatformFeePct}% plataforma · {opConfig.defaultAffiliatePct}% afiliado
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigate && (
            <button
              onClick={() => onNavigate('pdv')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs px-3.5 py-2 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors font-bold shadow-sm"
            >
              <Sparkles size={13} /> Nova Venda / Live
            </button>
          )}
          <button
            onClick={load}
            className="text-xs px-3 py-2 rounded-xl th-surface2 border th-border th-text hover:border-primary/40 transition-colors font-medium"
          >
            ↻ Atualizar
          </button>
        </div>
      </div>

      {/* Meta de Lucro Mensal */}
      <div className="th-card p-4 border-l-4 border-l-emerald-500 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold th-text flex items-center gap-1.5">
            <Target size={14} className="text-emerald-500" /> Meta de Lucro Líquido do Mês
          </span>
          <span className="font-bold text-emerald-500">
            {fmt(data.netProfitMonth)} de {fmt(goal)} ({goalPct.toFixed(1)}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full th-surface2 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${Math.max(0, goalPct)}%` }}
          />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KPI
          icon={DollarSign}
          label="Vendas Hoje (GMV)"
          value={fmt(data.salesDay)}
          sub={`${data.ordersDay} pedido${data.ordersDay !== 1 ? 's' : ''} hoje`}
          color="bg-gradient-to-br from-[#fe2c55] to-rose-600"
        />
        <KPI
          icon={TrendingUp}
          label="Lucro Líquido Mês"
          value={fmt(data.netProfitMonth)}
          sub={`GMV: ${fmt(data.salesMonth)} (${data.ordersMonth} ped.)`}
          color="bg-emerald-500"
        />
        <KPI
          icon={ShoppingCart}
          label="Ticket Médio"
          value={fmt(data.ticketAvg)}
          sub="por pedido no mês"
          color="bg-violet-500"
        />
        <KPI
          icon={Package}
          label="Alertas Estoque"
          value={String(data.lowStock.length)}
          sub="SKUs abaixo do mínimo"
          color={data.lowStock.length > 0 ? 'bg-amber-500' : 'bg-teal-500'}
        />
      </div>

      {/* Charts & Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Top produtos */}
        <div className="th-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award size={16} className="text-primary" />
              <h2 className="font-semibold th-text text-sm">Produtos Mais Vendidos (Unidades)</h2>
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 16 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={118}
                  tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [v, 'Unidades']}
                />
                <Bar dataKey="vendas" radius={[0, 6, 6, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={i % 2 === 0 ? '#fe2c55' : '#25f4ee'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-44 th-muted text-sm">
              <ShoppingBag size={32} className="mb-2 opacity-30" />
              Nenhuma venda registrada ainda
            </div>
          )}
        </div>

        {/* Origem das Vendas TikTok */}
        <div className="th-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Radio size={16} className="text-secondary" />
                <h2 className="font-semibold th-text text-sm">Origem das Vendas TikTok Shop</h2>
              </div>
              <span className="text-[11px] th-muted">Conversão por canal</span>
            </div>

            <div className="space-y-3.5">
              {data.byChannel.map(ch => {
                const color = CHANNEL_COLORS[ch.channel] || '#14b8a6';
                const pct = Math.min(100, (ch.total / maxChannel) * 100);
                return (
                  <div key={ch.channel} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold th-text flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                        {ch.channel}
                        <span className="th-muted font-normal">({ch.orders} ped.)</span>
                      </span>
                      <span className="font-bold th-text">{fmt(ch.total)}</span>
                    </div>
                    <div className="w-full h-2 rounded-full th-surface2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t th-border text-[11px] th-muted flex items-center justify-between">
            <span>Taxas de plataforma & afiliados já descontadas do lucro</span>
            {onNavigate && (
              <button
                onClick={() => onNavigate('orders')}
                className="text-primary font-semibold inline-flex items-center gap-1 hover:underline"
              >
                Ver pedidos <ArrowRight size={12} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Alertas de estoque baixo */}
      <div className="th-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-500" />
            <h2 className="font-semibold th-text text-sm">Alertas de Estoque Baixo (Evite Pausar Anúncios!)</h2>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate('inventory')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Repor estoque →
            </button>
          )}
        </div>
        {data.lowStock.length === 0 ? (
          <div className="flex items-center justify-center py-6 text-emerald-500 text-sm gap-2">
            <Package size={20} /> Todos os SKUs estão com estoque saudável para Lives e Vídeos
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {data.lowStock.map(p => (
              <div
                key={p.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs sm:text-sm font-semibold text-rose-500 truncate">{p.name}</p>
                  <p className="text-[11px] th-muted font-mono">{p.sku}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-sm font-bold text-rose-500 block">{p.stock_qty} un.</span>
                  <span className="text-[10px] th-muted">mín: {p.stock_min}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreDashboard;
