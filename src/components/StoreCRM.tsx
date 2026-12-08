import React, { useEffect, useState } from 'react';
import {
  Users, Plus, Search, MessageCircle, Pencil, Trash2,
  X, Save, ChevronLeft, ChevronRight, DollarSign, Sparkles
} from 'lucide-react';
import {
  CrmLead, CrmOrigin, CrmStage, tiktokStoreService
} from '../services/tiktokStoreService';

const fmt = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

const STAGES: { id: CrmStage; badge: string; border: string }[] = [
  { id: 'Novo Lead', badge: 'bg-sky-500/15 text-sky-400', border: 'border-t-sky-500' },
  { id: 'Em Contato', badge: 'bg-amber-500/15 text-amber-400', border: 'border-t-amber-500' },
  { id: 'Negociando', badge: 'bg-violet-500/15 text-violet-400', border: 'border-t-violet-500' },
  { id: 'Cliente', badge: 'bg-emerald-500/15 text-emerald-500', border: 'border-t-emerald-500' },
];

const ORIGINS: CrmOrigin[] = ['Live Shop', 'Vídeo Curto', 'DM TikTok', 'Afiliado', 'Comentário'];

const EMPTY_FORM: Omit<CrmLead, 'id' | 'created_at'> = {
  name: '',
  tiktok_handle: '',
  phone: '',
  origin: 'Live Shop',
  stage: 'Novo Lead',
  estimated_value: 0,
  notes: '',
};

interface StoreCRMProps {
  onLeadAction?: () => void;
}

const StoreCRM: React.FC<StoreCRMProps> = ({ onLeadAction }) => {
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'Todos' | CrmStage>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<CrmLead, 'id' | 'created_at'>>(EMPTY_FORM);

  const load = () => setLeads(tiktokStoreService.getCrmLeads());
  useEffect(() => {
    load();
  }, []);

  const filtered = leads.filter(l => {
    const q = query.toLowerCase();
    const matchQ =
      !query ||
      l.name.toLowerCase().includes(q) ||
      l.tiktok_handle?.toLowerCase().includes(q) ||
      l.phone?.toLowerCase().includes(q) ||
      l.origin?.toLowerCase().includes(q);
    const matchStage = stageFilter === 'Todos' || l.stage === stageFilter;
    return matchQ && matchStage;
  });

  const openAdd = (defaultStage: CrmStage = 'Novo Lead') => {
    setForm({ ...EMPTY_FORM, stage: defaultStage });
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (lead: CrmLead) => {
    setForm({
      name: lead.name,
      tiktok_handle: lead.tiktok_handle,
      phone: lead.phone,
      origin: lead.origin,
      stage: lead.stage,
      estimated_value: lead.estimated_value,
      notes: lead.notes,
    });
    setEditId(lead.id);
    setShowForm(true);
  };

  const save = () => {
    if (!form.name.trim()) return;
    tiktokStoreService.saveCrmLead(form, editId);
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
    load();
    onLeadAction?.();
  };

  const remove = (id: number) => {
    if (!confirm('Remover este contato do CRM?')) return;
    tiktokStoreService.deleteCrmLead(id);
    load();
  };

  const stepStage = (lead: CrmLead, delta: -1 | 1) => {
    const idx = STAGES.findIndex(s => s.id === lead.stage);
    const next = STAGES[idx + delta];
    if (!next) return;
    tiktokStoreService.moveCrmStage(lead.id, next.id);
    load();
    onLeadAction?.();
  };

  const whatsappHref = (phone: string, name: string) => {
    const digits = phone.replace(/\D/g, '');
    if (!digits) return null;
    const full = digits.startsWith('55') ? digits : `55${digits}`;
    const msg = encodeURIComponent(`Olá ${name.split(' ')[0]}, tudo bem? Vi seu interesse na nossa loja no TikTok Shop!`);
    return `https://wa.me/${full}?text=${msg}`;
  };

  const totalPipeline = leads
    .filter(l => l.stage !== 'Cliente')
    .reduce((s, l) => s + (l.estimated_value || 0), 0);
  const totalClients = leads.filter(l => l.stage === 'Cliente').length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold th-text flex items-center gap-2">
            <Users size={22} className="text-primary" /> CRM Simples · Leads & Afiliados
          </h1>
          <p className="text-xs sm:text-sm th-muted mt-0.5">
            {leads.length} contatos · Pipeline ativo: <strong className="text-primary">{fmt(totalPipeline)}</strong> · {totalClients} clientes convertidos
          </p>
        </div>
        <button
          onClick={() => openAdd('Novo Lead')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus size={16} /> Novo Contato
        </button>
      </div>

      {/* Summary Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 th-muted pointer-events-none z-10" />
          <input
            className="th-input th-input-search"
            placeholder="Buscar nome, @usuario, WhatsApp..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        {/* Mobile/Filter stage pills */}
        <div className="flex gap-1.5 flex-wrap">
          {(['Todos', ...STAGES.map(s => s.id)] as ('Todos' | CrmStage)[]).map(st => (
            <button
              key={st}
              onClick={() => setStageFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                stageFilter === st ? 'bg-primary text-white' : 'th-surface2 th-muted hover:text-primary'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile App List View (< lg) */}
      <div className="lg:hidden space-y-2.5">
        {filtered.length === 0 ? (
          <div className="th-card p-8 text-center th-muted text-sm">Nenhum contato encontrado</div>
        ) : (
          filtered.map(lead => {
            const stStyle = STAGES.find(s => s.id === lead.stage) || STAGES[0];
            const wa = whatsappHref(lead.phone, lead.name);
            const idx = STAGES.findIndex(s => s.id === lead.stage);
            return (
              <div key={lead.id} className="th-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stStyle.badge}`}>
                        {lead.stage}
                      </span>
                      <span className="text-[10px] th-muted font-medium">{lead.origin}</span>
                    </div>
                    <p className="text-sm font-bold th-text mt-1 truncate">{lead.name}</p>
                    <p className="text-xs text-primary font-medium truncate">{lead.tiktok_handle || 'Sem @'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-emerald-500">{fmt(lead.estimated_value)}</p>
                  </div>
                </div>

                {lead.notes && (
                  <p className="text-xs th-muted line-clamp-2 th-surface2 px-2.5 py-1.5 rounded-lg">{lead.notes}</p>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t th-border">
                  <div className="flex items-center gap-1.5">
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold"
                      >
                        <MessageCircle size={13} /> WhatsApp
                      </a>
                    )}
                    <button onClick={() => openEdit(lead)} className="p-1.5 rounded-lg bg-primary/10 text-primary">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => remove(lead.id)} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      disabled={idx === 0}
                      onClick={() => stepStage(lead, -1)}
                      className="p-1.5 rounded-lg th-surface2 border th-border disabled:opacity-30"
                      title="Voltar etapa"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      disabled={idx === STAGES.length - 1}
                      onClick={() => stepStage(lead, 1)}
                      className="p-1.5 rounded-lg th-surface2 border th-border disabled:opacity-30"
                      title="Avançar etapa"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop PC Kanban Funnel (lg+) */}
      <div className="hidden lg:grid grid-cols-4 gap-4 items-start">
        {STAGES.map((stage, stageIdx) => {
          const colLeads = filtered.filter(l => l.stage === stage.id);
          const colSum = colLeads.reduce((s, l) => s + (l.estimated_value || 0), 0);
          return (
            <div key={stage.id} className={`th-card border-t-4 ${stage.border} p-3.5 space-y-3 min-h-[380px]`}>
              <div className="flex items-center justify-between pb-2 border-b th-border">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold th-text">{stage.id}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${stage.badge}`}>
                      {colLeads.length}
                    </span>
                  </div>
                  <p className="text-[11px] th-muted mt-0.5">{fmt(colSum)}</p>
                </div>
                <button
                  onClick={() => openAdd(stage.id)}
                  className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                  title={`Adicionar em ${stage.id}`}
                >
                  <Plus size={15} />
                </button>
              </div>

              <div className="space-y-2.5">
                {colLeads.length === 0 ? (
                  <div className="py-10 text-center text-xs th-muted opacity-60">Sem contatos aqui</div>
                ) : (
                  colLeads.map(lead => {
                    const wa = whatsappHref(lead.phone, lead.name);
                    return (
                      <div key={lead.id} className="p-3 rounded-xl th-surface2 border th-border space-y-2 hover:border-primary/40 transition-all">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded tiktok-pill text-primary">
                              {lead.origin}
                            </span>
                            <p className="text-xs font-bold th-text mt-1 truncate">{lead.name}</p>
                            <p className="text-[11px] text-primary font-medium truncate">{lead.tiktok_handle}</p>
                          </div>
                          <span className="text-xs font-bold text-emerald-500 flex items-center flex-shrink-0">
                            <DollarSign size={11} />
                            {lead.estimated_value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                          </span>
                        </div>

                        {lead.notes && <p className="text-[11px] th-muted line-clamp-2">{lead.notes}</p>}

                        <div className="flex items-center justify-between pt-1.5 border-t th-border">
                          <div className="flex items-center gap-1">
                            {wa && (
                              <a
                                href={wa}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 rounded-md bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                                title="Chamar no WhatsApp"
                              >
                                <MessageCircle size={12} />
                              </a>
                            )}
                            <button onClick={() => openEdit(lead)} className="p-1 rounded-md hover:bg-primary/15 text-primary">
                              <Pencil size={12} />
                            </button>
                            <button onClick={() => remove(lead.id)} className="p-1 rounded-md hover:bg-rose-500/15 text-rose-500">
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              disabled={stageIdx === 0}
                              onClick={() => stepStage(lead, -1)}
                              className="p-1 rounded-md th-surface border th-border disabled:opacity-25 hover:border-primary"
                              title="Mover para etapa anterior"
                            >
                              <ChevronLeft size={12} />
                            </button>
                            <button
                              disabled={stageIdx === STAGES.length - 1}
                              onClick={() => stepStage(lead, 1)}
                              className="p-1 rounded-md th-surface border th-border disabled:opacity-25 hover:border-primary"
                              title="Avançar etapa"
                            >
                              <ChevronRight size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="th-card w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b th-border">
              <h2 className="font-bold th-text flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                {editId ? 'Editar Contato CRM' : 'Novo Contato / Lead TikTok'}
              </h2>
              <button onClick={() => setShowForm(false)} className="th-muted hover:text-rose-500">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs th-muted font-medium mb-1">Nome / Creator *</label>
                <input
                  className="th-input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Mariana Lopes"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">@usuario TikTok</label>
                  <input
                    className="th-input"
                    value={form.tiktok_handle}
                    onChange={e => setForm(f => ({ ...f, tiktok_handle: e.target.value }))}
                    placeholder="@usuario"
                  />
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">WhatsApp</label>
                  <input
                    className="th-input"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="11999998888"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Origem</label>
                  <select
                    className="th-input"
                    value={form.origin}
                    onChange={e => setForm(f => ({ ...f, origin: e.target.value as CrmOrigin }))}
                  >
                    {ORIGINS.map(o => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs th-muted font-medium mb-1">Etapa do Funil</label>
                  <select
                    className="th-input"
                    value={form.stage}
                    onChange={e => setForm(f => ({ ...f, stage: e.target.value as CrmStage }))}
                  >
                    {STAGES.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs th-muted font-medium mb-1">Valor Estimado (R$)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className="th-input"
                  value={form.estimated_value || ''}
                  onChange={e => setForm(f => ({ ...f, estimated_value: parseFloat(e.target.value) || 0 }))}
                  placeholder="250"
                />
              </div>
              <div>
                <label className="block text-xs th-muted font-medium mb-1">Observações</label>
                <textarea
                  rows={2}
                  className="th-input"
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Produto de interesse, tamanho, comissão combinada..."
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t th-border">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm th-muted">
                Cancelar
              </button>
              <button
                onClick={save}
                disabled={!form.name.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-40"
              >
                <Save size={14} /> {editId ? 'Salvar' : 'Criar Contato'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreCRM;
