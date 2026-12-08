import React, { useEffect, useState, useRef } from 'react';
import {
  Search, Trash2, ShoppingCart, X, CreditCard, Banknote,
  Smartphone, CheckCircle, Radio, Video, Users, Store
} from 'lucide-react';
import { Product, TikTokChannel, tiktokStoreService } from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

interface CartItem extends Product {
  qty: number;
}

const PAYMENT_METHODS = [
  { id: 'PIX', label: 'PIX', icon: Smartphone },
  { id: 'Crédito', label: 'Crédito', icon: CreditCard },
  { id: 'Débito', label: 'Débito', icon: CreditCard },
  { id: 'Saldo TikTok', label: 'Saldo TikTok', icon: Banknote },
];

const CHANNELS: { id: TikTokChannel; label: string; defaultAffiliate: number; icon: any }[] = [
  { id: 'Live Shop', label: 'Live Shop', defaultAffiliate: 0, icon: Radio },
  { id: 'Vídeo Curto', label: 'Vídeo Curto', defaultAffiliate: 8, icon: Video },
  { id: 'Afiliado', label: 'Afiliado', defaultAffiliate: 12, icon: Users },
  { id: 'Vitrine', label: 'Vitrine', defaultAffiliate: 0, icon: Store },
];

interface StorePDVProps {
  onOrderCreated?: () => void;
}

const StorePDV: React.FC<StorePDVProps> = ({ onOrderCreated }) => {
  const [opConfig] = useState(() => tiktokStoreService.getOperationConfig());
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState('PIX');
  const [channel, setChannel] = useState<TikTokChannel>('Live Shop');
  const [clientName, setClientName] = useState('');
  const [tiktokHandle, setTiktokHandle] = useState('');
  const [platformFeePct, setPlatformFeePct] = useState(() => opConfig.defaultPlatformFeePct ?? 6);
  const [affiliateFeePct, setAffiliateFeePct] = useState(0);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [filteredProds, setFilteredProds] = useState<Product[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const loadProducts = () => setProducts(tiktokStoreService.getProducts());

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (query.trim().length < 1) {
      setFilteredProds([]);
      setShowDropdown(false);
      return;
    }
    const q = query.toLowerCase();
    const filtered = products
      .filter(p => p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
      .slice(0, 8);
    setFilteredProds(filtered);
    setShowDropdown(filtered.length > 0);
  }, [query, products]);

  const handleSelectChannel = (ch: TikTokChannel) => {
    setChannel(ch);
    if (ch === 'Afiliado') {
      setAffiliateFeePct(opConfig.defaultAffiliatePct ?? 12);
    } else {
      const found = CHANNELS.find(c => c.id === ch);
      if (found) setAffiliateFeePct(found.defaultAffiliate);
    }
  };

  const addToCart = (p: Product) => {
    if (p.stock_qty <= 0) return;
    setCart(prev => {
      const existing = prev.find(c => c.id === p.id);
      if (existing) {
        if (existing.qty >= p.stock_qty) return prev;
        return prev.map(c => (c.id === p.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...p, qty: 1 }];
    });
    setQuery('');
    setShowDropdown(false);
  };

  const changeQty = (id: number, delta: number) => {
    setCart(prev =>
      prev.map(c => (c.id === id ? { ...c, qty: Math.max(1, Math.min(c.stock_qty, c.qty + delta)) } : c))
    );
  };

  const removeItem = (id: number) => setCart(prev => prev.filter(c => c.id !== id));
  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setClientName('');
    setTiktokHandle('');
  };

  const subtotal = cart.reduce((s, c) => s + c.sell_price * c.qty, 0);
  const total = Math.max(0, subtotal - discount);
  const totalCost = cart.reduce((s, c) => s + c.cost_price * c.qty, 0);
  const platformFee = (total * platformFeePct) / 100;
  const affiliateFee = (total * affiliateFeePct) / 100;
  const packagingCost = cart.length > 0 ? opConfig.packagingCostPerOrder || 0 : 0;
  const netProfit = total - totalCost - platformFee - affiliateFee - packagingCost;

  const finalizeSale = () => {
    if (cart.length === 0) return;
    const order = tiktokStoreService.createOrder({
      client_name: clientName || 'Cliente TikTok Shop',
      tiktok_handle: tiktokHandle || '@cliente.live',
      channel,
      payment_method: payMethod,
      discount,
      platform_fee_pct: platformFeePct,
      affiliate_fee_pct: affiliateFeePct,
      items: cart.map(c => ({ product_id: c.id, qty: c.qty, unit_price: c.sell_price })),
    });
    setSuccessId(order.id);
    clearCart();
    loadProducts();
    onOrderCreated?.();
    setTimeout(() => setSuccessId(null), 4000);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:h-full">
      {/* Left: Product Search & Catalog */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2 mb-1">
            <ShoppingCart size={22} className="text-primary" /> Caixa Rápido / Live Checkout
          </h1>
          <p className="text-xs sm:text-sm th-muted">
            Lance pedidos de Live, Vídeo ou Balcão com cálculo automático de taxas TikTok e lucro real
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 th-muted pointer-events-none z-10" />
          <input
            ref={searchRef}
            className="th-input th-input-search"
            placeholder="Buscar produto por nome ou SKU (ex: Sérum, TTS-BEL-01)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && filteredProds.length > 0 && addToCart(filteredProds[0])}
          />
          {showDropdown && (
            <div className="absolute z-30 mt-1 w-full th-card shadow-xl rounded-xl overflow-hidden border th-border">
              {filteredProds.map(p => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-primary/5 transition-colors border-b th-border last:border-0"
                >
                  <div className="text-left min-w-0 pr-2">
                    <p className="text-sm font-medium th-text truncate">{p.name}</p>
                    <p className="text-xs th-muted">
                      {p.sku} · {p.category} · Estoque: {p.stock_qty}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-primary">{fmt(p.sell_price)}</p>
                    {p.stock_qty <= 0 && <span className="text-xs text-rose-500">Sem estoque</span>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div className="flex-1 lg:overflow-y-auto">
          <p className="text-[11px] th-muted mb-2 font-semibold uppercase tracking-wider">
            Toque para adicionar ao pedido ({products.length} SKUs)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
            {products.map(p => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={p.stock_qty <= 0}
                className={`th-card p-3 text-left transition-all hover:border-primary/50 hover:shadow-md active:scale-95 ${
                  p.stock_qty <= 0 ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              >
                <div className="w-full h-1.5 rounded-full th-surface2 mb-2 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${p.stock_qty <= p.stock_min ? 'bg-rose-500' : 'bg-primary'}`}
                    style={{ width: `${Math.min(100, (p.stock_qty / 50) * 100)}%` }}
                  />
                </div>
                {p.viral_tag && (
                  <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary mb-1">
                    {p.viral_tag}
                  </span>
                )}
                <p className="text-xs font-semibold th-text leading-snug line-clamp-2">{p.name}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[11px] th-muted">{p.stock_qty} un.</span>
                  <span className="text-sm font-bold text-primary">{fmt(p.sell_price)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Cart & TikTok Profit Summary */}
      <div className="w-full lg:w-96 flex-shrink-0 flex flex-col gap-3">
        <div className="th-card p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold th-text flex items-center gap-1.5 text-sm">
              <ShoppingCart size={15} className="text-primary" /> Carrinho do Pedido
              {cart.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary text-white text-xs">
                  {cart.reduce((s, c) => s + c.qty, 0)}
                </span>
              )}
            </h2>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-rose-500 hover:underline flex items-center gap-1">
                <Trash2 size={11} /> Limpar
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 th-muted text-sm">
              <ShoppingCart size={36} className="opacity-20 mb-2" />
              Toque em um produto para iniciar
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2 max-h-60 lg:max-h-none">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-2 p-2.5 rounded-xl th-surface2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold th-text truncate">{item.name}</p>
                    <p className="text-[11px] th-muted">{fmt(item.sell_price)} un.</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => changeQty(item.id, -1)}
                      className="w-6 h-6 rounded-lg th-surface flex items-center justify-center text-sm font-bold th-text border th-border"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-xs font-bold th-text">{item.qty}</span>
                    <button
                      onClick={() => changeQty(item.id, +1)}
                      className="w-6 h-6 rounded-lg th-surface flex items-center justify-center text-sm font-bold th-text border th-border"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-xs font-bold text-primary">{fmt(item.sell_price * item.qty)}</p>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-rose-400 hover:text-rose-500 p-0.5">
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TikTok Channel, Fees & Payment */}
        <div className="th-card p-4 space-y-3">
          {/* Canal */}
          <div>
            <p className="text-[11px] th-muted mb-1.5 font-semibold uppercase">Canal TikTok Shop</p>
            <div className="grid grid-cols-2 gap-1.5">
              {CHANNELS.map(ch => (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChannel(ch.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    channel === ch.id
                      ? 'bg-primary text-white border-primary'
                      : 'th-surface2 th-text border-transparent hover:border-primary/30'
                  }`}
                >
                  <ch.icon size={12} /> {ch.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cliente + @usuario */}
          <div className="grid grid-cols-2 gap-2">
            <input
              className="th-input text-xs py-2"
              placeholder="Nome cliente (opcional)"
              value={clientName}
              onChange={e => setClientName(e.target.value)}
            />
            <input
              className="th-input text-xs py-2"
              placeholder="@usuario.tiktok"
              value={tiktokHandle}
              onChange={e => setTiktokHandle(e.target.value)}
            />
          </div>

          {/* Pagamento */}
          <div>
            <p className="text-[11px] th-muted mb-1.5 font-semibold uppercase">Pagamento</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PAYMENT_METHODS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setPayMethod(m.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    payMethod === m.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'th-surface2 th-text border-transparent hover:border-primary/30'
                  }`}
                >
                  <m.icon size={12} /> {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Taxas & Desconto */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] th-muted font-semibold block mb-1">Taxa TikTok %</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={platformFeePct}
                onChange={e => setPlatformFeePct(parseFloat(e.target.value) || 0)}
                className="th-input text-xs py-1.5"
              />
            </div>
            <div>
              <label className="text-[10px] th-muted font-semibold block mb-1">Afiliado %</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={affiliateFeePct}
                onChange={e => setAffiliateFeePct(parseFloat(e.target.value) || 0)}
                className="th-input text-xs py-1.5"
              />
            </div>
            <div>
              <label className="text-[10px] th-muted font-semibold block mb-1">Desconto R$</label>
              <input
                type="number"
                min="0"
                step="1"
                value={discount || ''}
                onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
                className="th-input text-xs py-1.5"
                placeholder="0"
              />
            </div>
          </div>

          {/* Resumo + Lucro Líquido em tempo real */}
          <div className="space-y-1 text-xs border-t th-border pt-2.5">
            <div className="flex justify-between th-muted">
              <span>Subtotal</span>
              <span>{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between th-muted">
              <span>Taxas ({platformFeePct + affiliateFeePct}%) + Custo{packagingCost > 0 ? ' + Emb.' : ''}</span>
              <span className="text-rose-400">− {fmt(totalCost + platformFee + affiliateFee + packagingCost)}</span>
            </div>
            <div className="flex justify-between font-bold text-base th-text pt-1">
              <span>Total Pedido</span>
              <span className="text-primary">{fmt(total)}</span>
            </div>
            {cart.length > 0 && (
              <div className="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold">
                <span>Lucro Líquido Real:</span>
                <span>{fmt(netProfit)}</span>
              </div>
            )}
          </div>

          {/* Finalize */}
          <button
            onClick={finalizeSale}
            disabled={cart.length === 0}
            className={`w-full py-3 rounded-xl font-bold text-sm text-white transition-all ${
              cart.length === 0
                ? 'bg-slate-600/40 cursor-not-allowed'
                : 'bg-primary hover:bg-primary/90 active:scale-95 pulse-neon'
            }`}
          >
            {`✓ Registrar Venda — ${fmt(total)}`}
          </button>
        </div>

        {/* Success toast */}
        {successId && (
          <div className="th-card border-emerald-500 bg-emerald-500/10 p-3 flex items-center gap-2.5">
            <CheckCircle size={18} className="text-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-500">Pedido #{successId} registrado!</p>
              <p className="text-xs th-muted">Estoque e painel de lucro atualizados automaticamente.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StorePDV;
