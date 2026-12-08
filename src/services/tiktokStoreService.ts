export type TikTokChannel = 'Live Shop' | 'Vídeo Curto' | 'Afiliado' | 'Vitrine';
export type OrderStatus = 'Pago' | 'Enviado' | 'Pendente' | 'Cancelado';
export type CrmStage = 'Novo Lead' | 'Em Contato' | 'Negociando' | 'Cliente';
export type CrmOrigin = 'Live Shop' | 'Vídeo Curto' | 'DM TikTok' | 'Afiliado' | 'Comentário';

export interface OperationConfig {
  storeName: string;
  tiktokHandle: string;
  ownerName: string;
  whatsapp: string;
  defaultPlatformFeePct: number;
  defaultAffiliatePct: number;
  packagingCostPerOrder: number;
  monthlyProfitGoal: number;
  planName: string;
  onboardingCompleted: boolean;
}

export interface CrmLead {
  id: number;
  name: string;
  tiktok_handle: string;
  phone: string;
  origin: CrmOrigin;
  stage: CrmStage;
  estimated_value: number;
  notes: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  stock_min: number;
  tiktok_fee_pct: number;      // Taxa padrão TikTok Shop (%)
  affiliate_comm_pct: number;  // Comissão de creator/afiliado (%)
  viral_tag?: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  sku: string;
  qty: number;
  unit_price: number;
  cost_price: number;
  total: number;
}

export interface Order {
  id: number;
  client_name: string;
  tiktok_handle?: string;
  channel: TikTokChannel;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  platform_fee: number;
  affiliate_fee: number;
  net_profit: number;
  total: number;
  payment_method: string;
  tracking_code?: string;
  created_at: string;
  item_count: number;
  items: OrderItem[];
}

export interface StockMove {
  id: number;
  product_id: number;
  product_name: string;
  type: 'in' | 'out' | 'adjust';
  qty: number;
  reason: string;
  created_at: string;
  order_id?: number;
}

export interface DashData {
  salesDay: number;
  salesMonth: number;
  netProfitMonth: number;
  ticketAvg: number;
  ordersDay: number;
  ordersMonth: number;
  topProducts: { name: string; total_sold: number; revenue: number }[];
  byChannel: { channel: string; orders: number; total: number }[];
  lowStock: Product[];
}

const STORAGE_KEY = 'sm_tiktok_shop_db_v1';

interface StoreDB {
  products: Product[];
  orders: Order[];
  moves: StockMove[];
  crmLeads?: CrmLead[];
  operationConfig?: OperationConfig;
  nextProductId: number;
  nextOrderId: number;
  nextMoveId: number;
  nextLeadId?: number;
}

function buildDefaultOperationConfig(): OperationConfig {
  return {
    storeName: 'Minha Loja TikTok',
    tiktokHandle: '@minhaloja.br',
    ownerName: 'Empreendedor',
    whatsapp: '',
    defaultPlatformFeePct: 6,
    defaultAffiliatePct: 10,
    packagingCostPerOrder: 4.5,
    monthlyProfitGoal: 15000,
    planName: 'TikTok Shop Essencial (R$ 120/mês)',
    onboardingCompleted: false,
  };
}

function buildInitialCrmLeads(): CrmLead[] {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600 * 1000).toISOString();
  return [
    {
      id: 1,
      name: 'Mariana Lopes (Creator)',
      tiktok_handle: '@marilopes.glow',
      phone: '11988776655',
      origin: 'Afiliado',
      stage: 'Negociando',
      estimated_value: 1450,
      notes: '120k seguidores — quer kit Sérum + Ring Light para divulgar com 12% de comissão.',
      created_at: h(3),
    },
    {
      id: 2,
      name: 'Gabriel Oliveira',
      tiktok_handle: '@gabi.techbr',
      phone: '11977665544',
      origin: 'Live Shop',
      stage: 'Novo Lead',
      estimated_value: 299.8,
      notes: 'Pediu link no chat da live para 2x Mini Impressora Térmica.',
      created_at: h(1),
    },
    {
      id: 3,
      name: 'Camila Ferreira',
      tiktok_handle: '@camilaf.beauty',
      phone: '21999887766',
      origin: 'Live Shop',
      stage: 'Cliente',
      estimated_value: 239.7,
      notes: 'Compradora recorrente de skincare. Avisar quando chegar reposição de garrafas.',
      created_at: h(10),
    },
    {
      id: 4,
      name: 'Thiago Martins',
      tiktok_handle: '@thiagofit.sp',
      phone: '11966554433',
      origin: 'Vídeo Curto',
      stage: 'Em Contato',
      estimated_value: 480,
      notes: 'Interesse em atacado/combo de Creatina 300g para academia.',
      created_at: h(18),
    },
    {
      id: 5,
      name: 'Larissa Rocha',
      tiktok_handle: '@larissarocha',
      phone: '31991234567',
      origin: 'DM TikTok',
      stage: 'Novo Lead',
      estimated_value: 139.9,
      notes: 'Perguntou medidas do Conjunto Fitness Seamless P/M.',
      created_at: h(5),
    },
  ];
}

function buildInitialSeed(): StoreDB {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600 * 1000).toISOString();

  const products: Product[] = [
    {
      id: 1,
      name: 'Sérum Facial Vitamina C Glow 30ml',
      sku: 'TTS-BEL-01',
      category: 'Beleza & Skincare',
      cost_price: 24.50,
      sell_price: 79.90,
      stock_qty: 68,
      stock_min: 15,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 12,
      viral_tag: '🔥 Viral em Lives',
    },
    {
      id: 2,
      name: 'Mini Impressora Térmica Portátil Bluetooth',
      sku: 'TTS-ELE-02',
      category: 'Eletrônicos & Gadgets',
      cost_price: 58.00,
      sell_price: 149.90,
      stock_qty: 24,
      stock_min: 10,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 10,
      viral_tag: '⚡ Top Vídeo Curto',
    },
    {
      id: 3,
      name: 'Kit 3 Garrafas Térmicas Motivacionais 2L',
      sku: 'TTS-CAS-03',
      category: 'Casa & Cozinha',
      cost_price: 29.00,
      sell_price: 89.90,
      stock_qty: 8,
      stock_min: 12,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 15,
      viral_tag: '⚠ Repor Estoque',
    },
    {
      id: 4,
      name: 'Conjunto Fitness Seamless Alta Compressão',
      sku: 'TTS-MOD-04',
      category: 'Moda & Vestuário',
      cost_price: 45.00,
      sell_price: 139.90,
      stock_qty: 35,
      stock_min: 10,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 12,
      viral_tag: '🎥 Showcase',
    },
    {
      id: 5,
      name: 'Ring Light Mesa 26cm + Tripé Articulado',
      sku: 'TTS-ACE-05',
      category: 'Acessórios',
      cost_price: 34.00,
      sell_price: 99.90,
      stock_qty: 4,
      stock_min: 8,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 10,
      viral_tag: '⚠ Estoque Crítico',
    },
    {
      id: 6,
      name: 'Creatina Monohidratada 300g Pura',
      sku: 'TTS-SUP-06',
      category: 'Suplementos & Fitness',
      cost_price: 36.00,
      sell_price: 94.90,
      stock_qty: 52,
      stock_min: 15,
      tiktok_fee_pct: 6,
      affiliate_comm_pct: 14,
      viral_tag: '🔥 Afiliados 14%',
    },
  ];

  const calcOrder = (
    id: number,
    client_name: string,
    tiktok_handle: string,
    channel: TikTokChannel,
    status: OrderStatus,
    payment_method: string,
    hoursAgo: number,
    discount: number,
    tracking_code: string,
    lineSpecs: { productId: number; qty: number }[]
  ): Order => {
    const items: OrderItem[] = lineSpecs.map((spec, idx) => {
      const p = products.find(pr => pr.id === spec.productId)!;
      return {
        id: id * 100 + idx + 1,
        product_id: p.id,
        product_name: p.name,
        sku: p.sku,
        qty: spec.qty,
        unit_price: p.sell_price,
        cost_price: p.cost_price,
        total: Number((p.sell_price * spec.qty).toFixed(2)),
      };
    });
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    const total = Math.max(0, Number((subtotal - discount).toFixed(2)));
    const costTotal = items.reduce((s, i) => s + i.cost_price * i.qty, 0);
    const platform_fee = Number((total * 0.06).toFixed(2));
    const affiliateRate = channel === 'Afiliado' ? 0.12 : channel === 'Vídeo Curto' ? 0.08 : 0;
    const affiliate_fee = Number((total * affiliateRate).toFixed(2));
    const net_profit = Number((total - costTotal - platform_fee - affiliate_fee).toFixed(2));
    return {
      id,
      client_name,
      tiktok_handle,
      channel,
      status,
      subtotal,
      discount,
      platform_fee,
      affiliate_fee,
      net_profit,
      total,
      payment_method,
      tracking_code,
      created_at: h(hoursAgo),
      item_count: items.reduce((s, i) => s + i.qty, 0),
      items,
    };
  };

  const orders: Order[] = [
    calcOrder(1042, 'Camila Ferreira', '@camilaf.beauty', 'Live Shop', 'Pago', 'PIX', 0.5, 10, 'TTBR-8841201', [
      { productId: 1, qty: 2 },
      { productId: 3, qty: 1 },
    ]),
    calcOrder(1041, 'Lucas Almeida', '@lucasalmeida.tech', 'Vídeo Curto', 'Pago', 'Crédito', 2.2, 0, 'TTBR-8841195', [
      { productId: 2, qty: 1 },
      { productId: 5, qty: 1 },
    ]),
    calcOrder(1040, 'Beatriz Souza', '@biatreina', 'Afiliado', 'Enviado', 'PIX', 5.0, 0, 'TTBR-8841144', [
      { productId: 4, qty: 1 },
      { productId: 6, qty: 2 },
    ]),
    calcOrder(1039, 'Rafael Costa', '@rafa.imports', 'Vitrine', 'Pago', 'Débito', 18.0, 5, 'TTBR-8840988', [
      { productId: 2, qty: 2 },
    ]),
    calcOrder(1038, 'Juliana Mendes', '@jumendes.fit', 'Live Shop', 'Enviado', 'Saldo TikTok', 26.0, 0, 'TTBR-8840751', [
      { productId: 1, qty: 3 },
      { productId: 4, qty: 1 },
    ]),
    calcOrder(1037, 'Pedro Henrique', '@ph.gadgets', 'Vídeo Curto', 'Pendente', 'PIX', 32.0, 0, 'TTBR-8840612', [
      { productId: 5, qty: 2 },
    ]),
  ];

  const moves: StockMove[] = [
    { id: 1, product_id: 1, product_name: products[0].name, type: 'out', qty: 2, reason: 'Venda TikTok Shop (Live Shop)', created_at: h(0.5), order_id: 1042 },
    { id: 2, product_id: 3, product_name: products[2].name, type: 'out', qty: 1, reason: 'Venda TikTok Shop (Live Shop)', created_at: h(0.5), order_id: 1042 },
    { id: 3, product_id: 2, product_name: products[1].name, type: 'out', qty: 1, reason: 'Venda TikTok Shop (Vídeo Curto)', created_at: h(2.2), order_id: 1041 },
    { id: 4, product_id: 6, product_name: products[5].name, type: 'in', qty: 30, reason: 'Reposição Fornecedor Lote #14', created_at: h(14) },
    { id: 5, product_id: 4, product_name: products[3].name, type: 'in', qty: 20, reason: 'Entrada Estoque Coleção Verão', created_at: h(24) },
  ];

  return {
    products,
    orders,
    moves,
    crmLeads: buildInitialCrmLeads(),
    operationConfig: buildDefaultOperationConfig(),
    nextProductId: 7,
    nextOrderId: 1043,
    nextMoveId: 6,
    nextLeadId: 6,
  };
}

function loadDB(): StoreDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
        let changed = false;
        if (!Array.isArray(parsed.crmLeads)) {
          parsed.crmLeads = buildInitialCrmLeads();
          parsed.nextLeadId = 6;
          changed = true;
        }
        if (!parsed.operationConfig) {
          parsed.operationConfig = buildDefaultOperationConfig();
          changed = true;
        }
        if (changed) saveDB(parsed);
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  const seed = buildInitialSeed();
  saveDB(seed);
  return seed;
}

function saveDB(db: StoreDB): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export const tiktokStoreService = {
  resetDemo(): StoreDB {
    const seed = buildInitialSeed();
    saveDB(seed);
    return seed;
  },

  getOperationConfig(): OperationConfig {
    return loadDB().operationConfig || buildDefaultOperationConfig();
  },

  saveOperationConfig(partial: Partial<OperationConfig>, syncAllProducts = false): OperationConfig {
    const db = loadDB();
    const updated: OperationConfig = {
      ...(db.operationConfig || buildDefaultOperationConfig()),
      ...partial,
    };
    db.operationConfig = updated;
    if (syncAllProducts) {
      db.products = db.products.map(p => ({
        ...p,
        tiktok_fee_pct: updated.defaultPlatformFeePct,
        affiliate_comm_pct: updated.defaultAffiliatePct,
      }));
    }
    saveDB(db);
    return updated;
  },

  getProducts(): Product[] {
    return loadDB().products;
  },

  saveProduct(input: Omit<Product, 'id'>, editId?: number | null): Product {
    const db = loadDB();
    if (editId) {
      let updated: Product | null = null;
      db.products = db.products.map(p => {
        if (p.id === editId) {
          updated = { ...input, id: editId };
          return updated;
        }
        return p;
      });
      saveDB(db);
      return updated!;
    }
    const created: Product = { ...input, id: db.nextProductId++ };
    db.products.unshift(created);
    if (created.stock_qty > 0) {
      db.moves.unshift({
        id: db.nextMoveId++,
        product_id: created.id,
        product_name: created.name,
        type: 'in',
        qty: created.stock_qty,
        reason: 'Estoque inicial do produto',
        created_at: new Date().toISOString(),
      });
    }
    saveDB(db);
    return created;
  },

  deleteProduct(id: number): void {
    const db = loadDB();
    db.products = db.products.filter(p => p.id !== id);
    saveDB(db);
  },

  getOrders(): Order[] {
    return loadDB().orders;
  },

  createOrder(payload: {
    client_name: string;
    tiktok_handle?: string;
    channel: TikTokChannel;
    payment_method: string;
    discount: number;
    platform_fee_pct: number;
    affiliate_fee_pct: number;
    items: { product_id: number; qty: number; unit_price: number }[];
  }): Order {
    const db = loadDB();
    const orderId = db.nextOrderId++;
    const nowIso = new Date().toISOString();

    const orderItems: OrderItem[] = payload.items.map((it, idx) => {
      const prod = db.products.find(p => p.id === it.product_id);
      const costPrice = prod ? prod.cost_price : 0;
      if (prod) {
        prod.stock_qty = Math.max(0, prod.stock_qty - it.qty);
        db.moves.unshift({
          id: db.nextMoveId++,
          product_id: prod.id,
          product_name: prod.name,
          type: 'out',
          qty: it.qty,
          reason: `Venda TikTok Shop (${payload.channel})`,
          created_at: nowIso,
          order_id: orderId,
        });
      }
      return {
        id: orderId * 100 + idx + 1,
        product_id: it.product_id,
        product_name: prod?.name || 'Produto',
        sku: prod?.sku || 'SKU',
        qty: it.qty,
        unit_price: it.unit_price,
        cost_price: costPrice,
        total: Number((it.unit_price * it.qty).toFixed(2)),
      };
    });

    const subtotal = orderItems.reduce((s, i) => s + i.total, 0);
    const total = Math.max(0, Number((subtotal - (payload.discount || 0)).toFixed(2)));
    const costTotal = orderItems.reduce((s, i) => s + i.cost_price * i.qty, 0);
    const platform_fee = Number(((total * (payload.platform_fee_pct || 0)) / 100).toFixed(2));
    const affiliate_fee = Number(((total * (payload.affiliate_fee_pct || 0)) / 100).toFixed(2));
    const packagingCost = db.operationConfig?.packagingCostPerOrder || 0;
    const net_profit = Number((total - costTotal - platform_fee - affiliate_fee - packagingCost).toFixed(2));

    const order: Order = {
      id: orderId,
      client_name: payload.client_name.trim() || 'Cliente TikTok Shop',
      tiktok_handle: payload.tiktok_handle?.trim() || '@comprador.tiktok',
      channel: payload.channel,
      status: 'Pago',
      subtotal,
      discount: payload.discount || 0,
      platform_fee,
      affiliate_fee,
      net_profit,
      total,
      payment_method: payload.payment_method,
      tracking_code: `TTBR-${Math.floor(8840000 + Math.random() * 99999)}`,
      created_at: nowIso,
      item_count: orderItems.reduce((s, i) => s + i.qty, 0),
      items: orderItems,
    };

    db.orders.unshift(order);
    saveDB(db);
    return order;
  },

  updateOrderStatus(id: number, status: OrderStatus): void {
    const db = loadDB();
    db.orders = db.orders.map(o => (o.id === id ? { ...o, status } : o));
    saveDB(db);
  },

  getCrmLeads(): CrmLead[] {
    return loadDB().crmLeads || [];
  },

  saveCrmLead(input: Omit<CrmLead, 'id' | 'created_at'>, editId?: number | null): CrmLead {
    const db = loadDB();
    const list = db.crmLeads || [];
    if (editId) {
      let updated: CrmLead | null = null;
      db.crmLeads = list.map(l => {
        if (l.id === editId) {
          updated = { ...l, ...input, id: editId };
          return updated;
        }
        return l;
      });
      saveDB(db);
      return updated!;
    }
    const nextId = (db.nextLeadId || list.length + 1);
    db.nextLeadId = nextId + 1;
    const created: CrmLead = {
      ...input,
      id: nextId,
      created_at: new Date().toISOString(),
    };
    db.crmLeads = [created, ...list];
    saveDB(db);
    return created;
  },

  moveCrmStage(id: number, stage: CrmStage): void {
    const db = loadDB();
    db.crmLeads = (db.crmLeads || []).map(l => (l.id === id ? { ...l, stage } : l));
    saveDB(db);
  },

  deleteCrmLead(id: number): void {
    const db = loadDB();
    db.crmLeads = (db.crmLeads || []).filter(l => l.id !== id);
    saveDB(db);
  },

  getStockMoves(): StockMove[] {
    return loadDB().moves;
  },

  adjustStock(productId: number, qtyDelta: number, reason: string): void {
    const db = loadDB();
    const prod = db.products.find(p => p.id === productId);
    if (!prod || !qtyDelta) return;
    prod.stock_qty = Math.max(0, prod.stock_qty + qtyDelta);
    db.moves.unshift({
      id: db.nextMoveId++,
      product_id: prod.id,
      product_name: prod.name,
      type: qtyDelta > 0 ? 'in' : 'out',
      qty: Math.abs(qtyDelta),
      reason: reason.trim() || (qtyDelta > 0 ? 'Reposição manual' : 'Baixa de estoque'),
      created_at: new Date().toISOString(),
    });
    saveDB(db);
  },

  getDashboard(): DashData {
    const db = loadDB();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const monthKey = todayKey.slice(0, 7);

    const activeOrders = db.orders.filter(o => o.status !== 'Cancelado');
    const dayOrders = activeOrders.filter(o => {
      const d = new Date(o.created_at);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return k === todayKey;
    });
    const monthOrders = activeOrders.filter(o => {
      const d = new Date(o.created_at);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return k === monthKey;
    });

    const salesDay = dayOrders.reduce((s, o) => s + o.total, 0);
    const salesMonth = monthOrders.reduce((s, o) => s + o.total, 0);
    const netProfitMonth = monthOrders.reduce((s, o) => s + o.net_profit, 0);
    const ticketAvg = monthOrders.length > 0 ? salesMonth / monthOrders.length : 0;

    const prodMap = new Map<string, { name: string; total_sold: number; revenue: number }>();
    const channelMap = new Map<string, { channel: string; orders: number; total: number }>();

    for (const o of activeOrders) {
      const ch = channelMap.get(o.channel) || { channel: o.channel, orders: 0, total: 0 };
      ch.orders += 1;
      ch.total += o.total;
      channelMap.set(o.channel, ch);

      for (const item of o.items) {
        const p = prodMap.get(item.product_name) || { name: item.product_name, total_sold: 0, revenue: 0 };
        p.total_sold += item.qty;
        p.revenue += item.total;
        prodMap.set(item.product_name, p);
      }
    }

    const topProducts = Array.from(prodMap.values())
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 5);

    const byChannel = Array.from(channelMap.values()).sort((a, b) => b.total - a.total);
    const lowStock = db.products.filter(p => p.stock_qty <= p.stock_min);

    return {
      salesDay,
      salesMonth,
      netProfitMonth,
      ticketAvg,
      ordersDay: dayOrders.length,
      ordersMonth: monthOrders.length,
      topProducts,
      byChannel,
      lowStock,
    };
  },
};
