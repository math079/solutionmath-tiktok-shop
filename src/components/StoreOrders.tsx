import React, { useEffect, useState } from 'react';
import { ClipboardList, Eye, X, ChevronDown, Truck } from 'lucide-react';
import { Order, OrderStatus, tiktokStoreService } from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
const fmtDate = (d: string) =>
  new Date(d).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const STATUS_COLORS: Record<string, string> = {
  Pago: 'bg-emerald-500/15 text-emerald-500',
  Enviado: 'bg-sky-500/15 text-sky-400',
  Pendente: 'bg-amber-500/15 text-amber-500',
  Cancelado: 'bg-rose-500/15 text-rose-500',
};

const StoreOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const load = () => setOrders(tiktokStoreService.getOrders());
  useEffect(() => {
    load();
  }, []);

  const updateStatus = (id: number, status: OrderStatus) => {
    tiktokStoreService.updateOrderStatus(id, status);
    load();
    if (selected?.id === id) setSelected(prev => (prev ? { ...prev, status } : null));
  };

  const filtered = orders.filter(o => {
    const q = filter.toLowerCase();
    const matchSearch =
      !filter ||
      o.client_name?.toLowerCase().includes(q) ||
      o.tiktok_handle?.toLowerCase().includes(q) ||
      o.tracking_code?.toLowerCase().includes(q) ||
      String(o.id).includes(filter);
    const matchStatus = statusFilter === 'Todos' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const dayTotal = filtered
    .filter(o => {
      const d = new Date(o.created_at);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return k === todayKey && o.status !== 'Cancelado';
    })
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2">
            <ClipboardList size={22} className="text-primary" /> Pedidos TikTok Shop
          </h1>
          <p className="text-xs sm:text-sm th-muted mt-0.5">
            {orders.length} pedido{orders.length !== 1 ? 's' : ''} registrado{orders.length !== 1 ? 's' : ''} · Comissões e lucro calculados
          </p>
        </div>
        <div className="th-card px-4 py-2 sm:text-right inline-flex sm:block items-center justify-between">
          <p className="text-[11px] th-muted">Vendas hoje (filtrado)</p>
          <p className="text-lg sm:text-xl font-bold text-primary">{fmt(dayTotal)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <input
          className="th-input sm:max-w-xs"
          placeholder="Buscar pedido, @usuario, rastreio..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <div className="flex gap-1.5 flex-wrap">
          {['Todos', 'Pago', 'Enviado', 'Pendente', 'Cancelado'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s ? 'bg-primary text-white' : 'th-surface2 th-muted hover:text-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards (App View) */}
      <div className="md:hidden space-y-2.5">
        {filtered.length === 0 ? (
          <div className="th-card p-8 text-center th-muted text-sm">Nenhum pedido encontrado</div>
        ) : (
          filtered.map(o => (
            <div
              key={o.id}
              onClick={() => setSelected(o)}
              className="th-card p-4 space-y-2 active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">
                  #{String(o.id).padStart(4, '0')} · {o.channel}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_COLORS[o.status] || ''}`}>
                  {o.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <p className="text-sm font-bold th-text truncate">{o.client_name}</p>
                  <p className="text-[11px] th-muted truncate">
                    {o.tiktok_handle} · {o.item_count} {o.item_count === 1 ? 'item' : 'itens'}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold th-text">{fmt(o.total)}</p>
                  <p className="text-[11px] text-emerald-500 font-semibold">Lucro: {fmt(o.net_profit)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (PC View) */}
      <div className="hidden md:block th-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="th-surface2 border-b th-border">
                {['#', 'Data', 'Cliente / @', 'Canal', 'Total', 'Lucro Líquido', 'Status', 'Ações'].map(h => (
                  <th key={h} className="text-xs font-semibold th-muted text-left px-4 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 th-muted">
                    <ClipboardList size={32} className="mx-auto mb-2 opacity-20" />
                    Nenhum pedido encontrado
                  </td>
                </tr>
              ) : (
                filtered.map(o => (
                  <tr key={o.id} className="border-b th-border hover:bg-primary/5 transition-colors group">
                    <td className="px-4 py-3 font-mono text-xs th-muted">#{String(o.id).padStart(4, '0')}</td>
                    <td className="px-4 py-3 th-muted text-xs whitespace-nowrap">{fmtDate(o.created_at)}</td>
                    <td className="px-4 py-3">
                      <p className="th-text font-medium">{o.client_name}</p>
                      <p className="text-[11px] th-muted">{o.tiktok_handle}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs tiktok-pill text-primary font-medium whitespace-nowrap">
                        {o.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold th-text whitespace-nowrap">{fmt(o.total)}</td>
                    <td className="px-4 py-3 font-bold text-emerald-500 whitespace-nowrap">{fmt(o.net_profit)}</td>
                    <td className="px-4 py-3">
                      <div className="relative group/status">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                            STATUS_COLORS[o.status] || ''
                          }`}
                        >
                          {o.status} <ChevronDown size={10} />
                        </span>
                        <div className="absolute left-0 top-full mt-1 z-20 th-card shadow-xl rounded-xl overflow-hidden hidden group-hover/status:block min-w-[130px] border th-border">
                          {(['Pago', 'Enviado', 'Pendente', 'Cancelado'] as OrderStatus[]).map(s => (
                            <button
                              key={s}
                              onClick={() => updateStatus(o.id, s)}
                              className={`block w-full text-left px-3 py-2 text-xs hover:bg-primary/10 transition-colors ${
                                o.status === s ? 'font-bold text-primary' : 'th-text'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(o)}
                        className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"
                        title="Ver detalhes do pedido"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-end p-0 sm:p-4">
          <div className="th-card w-full sm:max-w-md max-h-[88vh] flex flex-col shadow-2xl rounded-t-2xl sm:rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b th-border">
              <div>
                <h2 className="font-bold th-text">Pedido #{String(selected.id).padStart(4, '0')}</h2>
                <p className="text-xs th-muted">{fmtDate(selected.created_at)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="th-muted hover:text-rose-500">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="th-surface2 rounded-xl p-3">
                  <p className="th-muted mb-0.5">Cliente</p>
                  <p className="font-semibold th-text">{selected.client_name}</p>
                  <p className="text-primary font-medium">{selected.tiktok_handle}</p>
                </div>
                <div className="th-surface2 rounded-xl p-3">
                  <p className="th-muted mb-0.5">Canal & Pagamento</p>
                  <p className="font-semibold th-text">{selected.channel}</p>
                  <p className="th-muted">{selected.payment_method}</p>
                </div>
              </div>

              {selected.tracking_code && (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl th-surface2 text-xs">
                  <span className="flex items-center gap-1.5 th-muted">
                    <Truck size={14} className="text-secondary" /> Rastreio TikTok
                  </span>
                  <span className="font-mono font-bold th-text">{selected.tracking_code}</span>
                </div>
              )}

              <div>
                <p className="text-[11px] th-muted font-semibold uppercase mb-2">Status do Pedido</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Pago', 'Enviado', 'Pendente', 'Cancelado'] as OrderStatus[]).map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        selected.status === s
                          ? 'bg-primary text-white border-primary'
                          : 'th-surface2 th-muted th-border'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] th-muted font-semibold uppercase mb-2">Itens do Pedido</p>
                <div className="space-y-2">
                  {selected.items.map(i => (
                    <div key={i.id} className="flex items-center justify-between text-sm th-surface2 p-2.5 rounded-xl">
                      <div className="min-w-0 pr-2">
                        <p className="font-medium th-text text-xs truncate">{i.product_name}</p>
                        <p className="text-[11px] th-muted">
                          {i.qty} × {fmt(i.unit_price)}
                        </p>
                      </div>
                      <span className="font-bold th-text text-xs flex-shrink-0">{fmt(i.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t th-border pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between th-muted">
                  <span>Taxa TikTok Shop</span>
                  <span className="text-rose-400">− {fmt(selected.platform_fee)}</span>
                </div>
                {selected.affiliate_fee > 0 && (
                  <div className="flex justify-between th-muted">
                    <span>Comissão Afiliado / Creator</span>
                    <span className="text-rose-400">− {fmt(selected.affiliate_fee)}</span>
                  </div>
                )}
                {selected.discount > 0 && (
                  <div className="flex justify-between th-muted">
                    <span>Desconto / Cupom</span>
                    <span>− {fmt(selected.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base th-text pt-1">
                  <span>Total Pago</span>
                  <span className="text-primary">{fmt(selected.total)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <span>Lucro Líquido Real</span>
                  <span>{fmt(selected.net_profit)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreOrders;
