import React, { useEffect, useState } from 'react';
import { Package, Plus, Pencil, Trash2, Search, X, Save } from 'lucide-react';
import { Product, tiktokStoreService } from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

const CATEGORIES = [
  'Beleza & Skincare',
  'Eletrônicos & Gadgets',
  'Moda & Vestuário',
  'Casa & Cozinha',
  'Suplementos & Fitness',
  'Acessórios',
  'Geral',
];

const EMPTY: Omit<Product, 'id'> = {
  name: '',
  sku: '',
  category: 'Beleza & Skincare',
  cost_price: 0,
  sell_price: 0,
  stock_qty: 0,
  stock_min: 10,
  tiktok_fee_pct: 6,
  affiliate_comm_pct: 10,
  viral_tag: '',
};

const StoreProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY);

  const load = () => setProducts(tiktokStoreService.getProducts());
  useEffect(() => {
    load();
  }, []);

  const filtered = products.filter(
    p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.sku?.toLowerCase().includes(query.toLowerCase()) ||
      p.category?.toLowerCase().includes(query.toLowerCase())
  );

  const openAdd = () => {
    setForm(EMPTY);
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      cost_price: p.cost_price,
      sell_price: p.sell_price,
      stock_qty: p.stock_qty,
      stock_min: p.stock_min,
      tiktok_fee_pct: p.tiktok_fee_pct,
      affiliate_comm_pct: p.affiliate_comm_pct,
      viral_tag: p.viral_tag || '',
    });
    setEditId(p.id);
    setShowForm(true);
  };

  const save = () => {
    if (!form.name || !form.sell_price) return;
    tiktokStoreService.saveProduct(form, editId);
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
    load();
  };

  const remove = (id: number) => {
    if (!confirm('Remover este produto do catálogo TikTok Shop?')) return;
    tiktokStoreService.deleteProduct(id);
    load();
  };

  const netUnitProfit = (p: Pick<Product, 'sell_price' | 'cost_price' | 'tiktok_fee_pct' | 'affiliate_comm_pct'>) => {
    const fees = (p.sell_price * ((p.tiktok_fee_pct || 0) + (p.affiliate_comm_pct || 0))) / 100;
    return p.sell_price - p.cost_price - fees;
  };

  const netMarginPct = (p: Pick<Product, 'sell_price' | 'cost_price' | 'tiktok_fee_pct' | 'affiliate_comm_pct'>) => {
    if (p.sell_price <= 0) return 0;
    return (netUnitProfit(p) / p.sell_price) * 100;
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2">
            <Package size={22} className="text-primary" /> Catálogo & Margem TikTok Shop
          </h1>
          <p className="text-xs sm:text-sm th-muted mt-0.5">
            {products.length} SKU{products.length !== 1 ? 's' : ''} ativo{products.length !== 1 ? 's' : ''} · Lucro líquido após taxa e afiliado
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus size={16} /> Novo Produto
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 th-muted pointer-events-none z-10" />
        <input
          className="th-input th-input-search"
          placeholder="Buscar nome, SKU, categoria..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {/* Mobile Cards (App View) */}
      <div className="md:hidden space-y-2.5">
        {filtered.length === 0 ? (
          <div className="th-card p-8 text-center th-muted text-sm">Nenhum produto encontrado</div>
        ) : (
          filtered.map(p => {
            const m = netMarginPct(p);
            const profit = netUnitProfit(p);
            return (
              <div key={p.id} className="th-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold th-text leading-snug">{p.name}</p>
                    <p className="text-[11px] th-muted font-mono mt-0.5">
                      {p.sku} · {p.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg bg-primary/10 text-primary">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t th-border">
                  <div>
                    <span className="th-muted block text-[10px]">Venda / Custo</span>
                    <span className="font-bold text-primary">{fmt(p.sell_price)}</span>
                    <span className="block text-[10px] th-muted">Custo: {fmt(p.cost_price)}</span>
                  </div>
                  <div>
                    <span className="th-muted block text-[10px]">Lucro Líquido</span>
                    <span className={`font-bold ${m >= 25 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {fmt(profit)}
                    </span>
                    <span className="block text-[10px] th-muted">{m.toFixed(0)}% ({p.affiliate_comm_pct}% afil.)</span>
                  </div>
                  <div className="text-right">
                    <span className="th-muted block text-[10px]">Estoque</span>
                    <span className={`font-bold text-sm ${p.stock_qty <= p.stock_min ? 'text-rose-500' : 'th-text'}`}>
                      {p.stock_qty} un.
                    </span>
                    <span className="block text-[10px] th-muted">mín {p.stock_min}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table (PC View) */}
      <div className="hidden md:block th-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="th-surface2 border-b th-border">
                {['Produto', 'SKU', 'Categoria', 'Custo', 'Venda', 'Taxas', 'Lucro Líquido', 'Estoque', 'Ações'].map(h => (
                  <th key={h} className="text-xs font-semibold th-muted text-left px-4 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 th-muted">
                    <Package size={32} className="mx-auto mb-2 opacity-20" />
                    Nenhum produto encontrado
                  </td>
                </tr>
              ) : (
                filtered.map(p => {
                  const m = netMarginPct(p);
                  const profit = netUnitProfit(p);
                  return (
                    <tr key={p.id} className="border-b th-border hover:bg-primary/5 transition-colors group">
                      <td className="px-4 py-3">
                        <p className="font-medium th-text">{p.name}</p>
                        {p.viral_tag && <span className="text-[10px] text-primary font-semibold">{p.viral_tag}</span>}
                      </td>
                      <td className="px-4 py-3 th-muted font-mono text-xs">{p.sku || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium whitespace-nowrap">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 th-muted">{fmt(p.cost_price)}</td>
                      <td className="px-4 py-3 font-semibold text-primary">{fmt(p.sell_price)}</td>
                      <td className="px-4 py-3 text-xs th-muted whitespace-nowrap">
                        {p.tiktok_fee_pct}% + {p.affiliate_comm_pct}% afil.
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`font-bold ${m >= 25 ? 'text-emerald-500' : m >= 12 ? 'text-amber-500' : 'text-rose-500'}`}>
                          {fmt(profit)} ({m.toFixed(0)}%)
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-bold ${p.stock_qty <= p.stock_min ? 'text-rose-500' : 'th-text'}`}>
                          {p.stock_qty}
                        </span>
                        {p.stock_qty <= p.stock_min && <span className="text-xs text-rose-400 ml-1">⚠</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="th-card w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b th-border">
              <h2 className="font-bold th-text">{editId ? 'Editar Produto' : 'Novo Produto TikTok Shop'}</h2>
              <button onClick={() => setShowForm(false)} className="th-muted hover:text-rose-500">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs th-muted font-medium mb-1">Nome do Produto *</label>
                <input
                  className="th-input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Sérum Facial Vitamina C"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">SKU</label>
                  <input
                    className="th-input"
                    value={form.sku}
                    onChange={e => setForm(f => ({ ...f, sku: e.target.value }))}
                    placeholder="Ex: TTS-007"
                  />
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Categoria</label>
                  <select
                    className="th-input"
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Custo Produto (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="th-input"
                    value={form.cost_price || ''}
                    onChange={e => setForm(f => ({ ...f, cost_price: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Preço Venda (R$) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="th-input"
                    value={form.sell_price || ''}
                    onChange={e => setForm(f => ({ ...f, sell_price: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Taxa TikTok (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="th-input"
                    value={form.tiktok_fee_pct}
                    onChange={e => setForm(f => ({ ...f, tiktok_fee_pct: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Comissão Afiliado (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="th-input"
                    value={form.affiliate_comm_pct}
                    onChange={e => setForm(f => ({ ...f, affiliate_comm_pct: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              {form.sell_price > 0 && (
                <div className="px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-500">
                  💰 Margem Líquida Real: <strong>{netMarginPct(form).toFixed(1)}%</strong> · Lucro/un:{' '}
                  <strong>{fmt(netUnitProfit(form))}</strong>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Estoque Atual</label>
                  <input
                    type="number"
                    min="0"
                    className="th-input"
                    value={form.stock_qty || ''}
                    onChange={e => setForm(f => ({ ...f, stock_qty: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Estoque Mínimo</label>
                  <input
                    type="number"
                    min="0"
                    className="th-input"
                    value={form.stock_min || ''}
                    onChange={e => setForm(f => ({ ...f, stock_min: parseInt(e.target.value) || 10 }))}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t th-border">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm th-muted">
                Cancelar
              </button>
              <button
                onClick={save}
                disabled={!form.name || !form.sell_price}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-40"
              >
                <Save size={14} /> {editId ? 'Salvar' : 'Criar Produto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreProducts;
