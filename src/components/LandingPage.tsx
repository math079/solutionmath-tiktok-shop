import React, { useEffect, useState } from 'react';
import {
  Play, Check, ArrowRight, Smartphone, Monitor, ShieldCheck,
  TrendingUp, Package, Users, Zap, MessageCircle, Sparkles,
  Video, FileText, Copy, CheckCircle2, HelpCircle, ChevronDown,
  ChevronUp, BarChart3, Radio, ExternalLink, Settings2
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface LandingPageProps {
  onOpenApp: () => void;
}

const WHATSAPP_NUMBER = '5511963384058';
const VSL_STORAGE_KEY = 'sm_tiktok_vsl_config_v1';

interface VslConfig {
  videoUrl: string;
  headline: string;
  subheadline: string;
  ctaText: string;
}

const DEFAULT_VSL: VslConfig = {
  videoUrl: '',
  headline: 'Descubra como saber seu Lucro Real no TikTok Shop em 30 segundos (sem planilha)',
  subheadline: 'Assista ao vídeo rápido abaixo ou clique em "Testar Sistema Ao Vivo" para ver na prática no seu celular ou PC.',
  ctaText: 'Quero Começar por R$ 120/mês',
};

function convertToEmbedUrl(rawUrl: string): { type: 'iframe' | 'video' | 'none'; src: string } {
  const url = rawUrl.trim();
  if (!url) return { type: 'none', src: '' };

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url };
  }

  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  // Loom / Panda / generic embed URL
  if (url.includes('loom.com/share/')) {
    return { type: 'iframe', src: url.replace('/share/', '/embed/') };
  }

  return { type: 'iframe', src: url };
}

const VANTAGENS = [
  {
    icon: TrendingUp,
    title: 'Lucro Real Descontando Taxas',
    desc: 'Você bate o olho e já sabe quanto sobrou de verdade no bolso depois de pagar produto, taxa do TikTok (6%) e comissão de afiliado.',
  },
  {
    icon: Radio,
    title: 'Caixa Rápido para Lives e Vídeos',
    desc: 'Vendeu na Live ou no Vídeo? Lance o pedido em 3 toques no celular ou PC e o sistema já registra pagamento, entrega e margem.',
  },
  {
    icon: Package,
    title: 'Estoque Que Avisa Antes de Acabar',
    desc: 'Quando um produto viraliza, você não pode pausar anúncio por falta de estoque. O sistema dá baixa sozinho e alerta no mínimo.',
  },
  {
    icon: Users,
    title: 'CRM Simples com WhatsApp',
    desc: 'Guarde clientes e criadores afiliados num funil visual fácil e chame no WhatsApp com 1 clique para recomprar ou fechar parceria.',
  },
  {
    icon: BarChart3,
    title: 'ERP Descomplicado (Sem Planilha)',
    desc: 'Feito para quem não quer dor de cabeça com Excel. Tudo mastigado: quanto entrou, quanto saiu, o que mais vende e o que repor.',
  },
  {
    icon: Smartphone,
    title: 'App no Celular + Completo no PC',
    desc: 'Acompanhe as vendas da rua pelo aplicativo no celular e gerencie pedidos, estoque e financeiro com conforto no computador.',
  },
];

const ERP_LAYMAN_PILLARS = [
  {
    step: '1',
    title: 'O que é o ERP aqui dentro?',
    text: 'ERP é só um nome bonito para "cérebro da loja". Em vez de usar um caderno para pedidos, outro para estoque e outra planilha para contas, tudo conversa sozinho.',
  },
  {
    step: '2',
    title: 'Vendeu 1 produto? 4 coisas acontecem sozinhas:',
    text: '1) O estoque diminui na hora; 2) A taxa do TikTok e do afiliado são descontadas; 3) O lucro líquido aparece no painel; 4) O cliente entra no seu CRM.',
  },
  {
    step: '3',
    title: 'Controle Financeiro sem precisar ser contador:',
    text: 'Você vê claramente quanto vendeu hoje, quanto custou sua mercadoria, quanto foi de taxa e qual foi o seu lucro livre para reinvestir ou colocar no bolso.',
  },
  {
    step: '4',
    title: 'Escala segura para Lives e Afiliados:',
    text: 'Saiba quais criadores e produtos dão lucro de verdade (e não apenas faturamento alto com margem negativa).',
  },
];

const FAQS = [
  {
    q: 'Nunca usei um ERP antes. Vou conseguir mexer sozinho?',
    a: 'Sim! Criamos o sistema justamente para quem quer praticidade sem termos difíceis. Você aprende em menos de 10 minutos, e ainda entregamos tudo configurado para sua loja.',
  },
  {
    q: 'Qual a diferença entre o Plano Start (R$ 120/mês) e o Plano Pro com ERP Completo?',
    a: 'O Plano Start (R$ 120/mês no mensal ou R$ 97/mês no anual) traz toda a operação TikTok Shop: Dashboard de Lucro, Caixa Live, Produtos com Taxa/Afiliado, Pedidos, Estoque e CRM. Já o Plano Pro com ERP Completo adiciona Financeiro DRE avançado, Contas a Pagar/Receber, Controle de Equipe/Comissões e emissão de relatórios executivos em PDF.',
  },
  {
    q: 'Funciona no meu celular Android, iPhone e no PC?',
    a: 'Sim! Ele abre direto no navegador do computador e também pode ser instalado como aplicativo no Android e no iPhone sem ocupar memória.',
  },
  {
    q: 'Posso testar antes de assinar?',
    a: 'Com certeza! Clique em "Testar Sistema Ao Vivo" nesta página mesmo e experimente todas as telas agora, tanto no celular quanto no PC.',
  },
];

const VSL_SCRIPT_TEMPLATE = `[GANCHO - 0s a 10s]
"Se você vende no TikTok Shop e no fim do mês olha o saldo e não sabe quanto realmente sobrou de lucro, presta atenção nos próximos 60 segundos."

[PROBLEMA - 10s a 25s]
"Muita loja fatura alto em Live e Vídeo Curto, mas esquece de somar taxa da plataforma, comissão de afiliado, custo do produto e furo de estoque. Quando vê, vendeu muito e lucrou quase nada."

[SOLUÇÃO - 25s a 50s]
"Por isso a Solution Math criou o TikTok Shop OS: um sistema formato App no celular + PC que junta caixa de vendas, estoque automático, CRM com WhatsApp e um ERP simples que calcula seu lucro líquido real na hora — sem planilha chata."

[OFERTA & CTA - 50s a 75s]
"Você começa hoje mesmo por apenas R$ 120 por mês — ou R$ 97/mês no plano anual com 2 meses grátis. Clica no botão abaixo para testar a demonstração ao vivo ou falar direto com nosso time no WhatsApp."`;

const LandingPage: React.FC<LandingPageProps> = ({ onOpenApp }) => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [vslTab, setVslTab] = useState<'watch' | 'create'>('watch');
  const [vslConfig, setVslConfig] = useState<VslConfig>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlVsl = params.get('vsl');
      const saved = localStorage.getItem(VSL_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : DEFAULT_VSL;
      return urlVsl ? { ...DEFAULT_VSL, ...parsed, videoUrl: urlVsl } : { ...DEFAULT_VSL, ...parsed };
    } catch {
      return DEFAULT_VSL;
    }
  });
  const [copiedVslLink, setCopiedVslLink] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    // Keep saved VSL synced when user edits
  }, [vslConfig]);

  const handleSaveVsl = () => {
    localStorage.setItem(VSL_STORAGE_KEY, JSON.stringify(vslConfig));
    setSavedToast(true);
    setVslTab('watch');
    setTimeout(() => setSavedToast(false), 3000);
  };

  const buildShareableVslUrl = () => {
    const base = window.location.origin + window.location.pathname;
    if (!vslConfig.videoUrl.trim()) return base;
    return `${base}?vsl=${encodeURIComponent(vslConfig.videoUrl.trim())}`;
  };

  const copyVslLink = () => {
    navigator.clipboard.writeText(buildShareableVslUrl());
    setCopiedVslLink(true);
    setTimeout(() => setCopiedVslLink(false), 2500);
  };

  const copyScript = () => {
    navigator.clipboard.writeText(VSL_SCRIPT_TEMPLATE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const waUrl = (planLabel: string) => {
    const text = encodeURIComponent(
      `Olá! Vim pela página do TikTok Shop OS (Solution Math) e quero contratar o ${planLabel}.`
    );
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  };

  const embed = convertToEmbedUrl(vslConfig.videoUrl);

  const essMonthly = 120;
  const essAnnualMonthly = 97;
  const erpMonthly = 247;
  const erpAnnualMonthly = 197;

  return (
    <div className="min-h-screen th-bg th-text flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 th-topbar backdrop-blur-md bg-opacity-90 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <img src="./icon.svg" alt="TikTok Shop OS" className="w-9 h-9 rounded-xl flex-shrink-0" />
            <div className="whitespace-nowrap">
              <p className="text-sm sm:text-base font-extrabold tracking-tight">
                TikTok Shop <span className="text-primary">OS</span>
              </p>
              <p className="text-[10px] th-muted font-medium">por Solution Math</p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold th-muted whitespace-nowrap">
            <a href="#vsl" className="hover:text-primary transition-colors">Vídeo / VSL</a>
            <a href="#vantagens" className="hover:text-primary transition-colors">Vantagens</a>
            <a href="#erp" className="hover:text-primary transition-colors">Plano ERP Simples</a>
            <a href="#precos" className="hover:text-primary transition-colors">Preços</a>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <ThemeToggle />
            <button
              onClick={onOpenApp}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all shadow-sm whitespace-nowrap"
            >
              <Smartphone size={14} />
              <span>Abrir App + PC</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-16">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full tiktok-pill text-xs font-bold text-primary">
            <Sparkles size={13} /> Sistema Completo TikTok Shop · App no Celular + PC
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.14]">
            Pare de vender no escuro no{' '}
            <span
              className="inline-block"
              style={{
                backgroundImage: 'linear-gradient(90deg, #00d4cb 0%, #fe2c55 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
              }}
            >
              TikTok Shop
            </span>
            .
            <br className="hidden sm:block" /> Veja seu <span className="text-emerald-500">Lucro Real</span> na hora.
          </h1>

          <p className="text-sm sm:text-lg th-muted max-w-2xl mx-auto leading-relaxed">
            Controle suas vendas de <strong>Lives, Vídeos e Afiliados</strong>, estoque automático, pedidos, CRM com WhatsApp e um <strong>ERP fácil de entender</strong> — tudo num único painel a partir de <strong className="th-text">R$ 120/mês</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href="#precos"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-primary text-white font-extrabold text-sm hover:bg-primary/90 transition-all pulse-neon"
            >
              <span>Ver Planos (A partir de R$ 120/mês)</span>
              <ArrowRight size={16} />
            </a>

            <button
              onClick={onOpenApp}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl th-surface border th-border font-bold text-sm hover:border-primary/50 transition-all"
            >
              <Monitor size={16} className="text-secondary" />
              <span>Testar Sistema Ao Vivo (Demo)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs th-muted pt-2">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Funciona no Celular e no PC</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Sem planilhas complicadas</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Implantação assistida</span>
          </div>
        </div>
      </section>

      {/* ABA VSL (PLAYER + CRIADOR DE VSL) */}
      <section id="vsl" className="px-4 sm:px-6 pb-16">
        <div className="max-w-4xl mx-auto th-card p-4 sm:p-6 shadow-xl border-t-4 border-t-primary space-y-5">
          {/* Aba Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b th-border pb-4">
            <div className="flex items-center gap-2">
              <Video size={18} className="text-primary" />
              <h2 className="font-bold text-sm sm:text-base th-text">Apresentação em Vídeo (VSL)</h2>
            </div>

            <div className="flex items-center gap-1.5 th-surface2 p-1 rounded-xl border th-border self-start sm:self-auto">
              <button
                onClick={() => setVslTab('watch')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  vslTab === 'watch' ? 'bg-primary text-white shadow-sm' : 'th-muted hover:th-text'
                }`}
              >
                <Play size={13} /> Assistir VSL
              </button>
              <button
                onClick={() => setVslTab('create')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  vslTab === 'create' ? 'bg-primary text-white shadow-sm' : 'th-muted hover:th-text'
                }`}
              >
                <Settings2 size={13} /> Criar / Configurar VSL
              </button>
            </div>
          </div>

          {vslTab === 'watch' ? (
            <div className="space-y-4">
              <div className="text-center space-y-1.5">
                <h3 className="text-lg sm:text-2xl font-extrabold th-text">{vslConfig.headline}</h3>
                <p className="text-xs sm:text-sm th-muted">{vslConfig.subheadline}</p>
              </div>

              {/* Player Container 16:9 */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden th-surface2 border th-border flex items-center justify-center">
                {embed.type === 'iframe' && (
                  <iframe
                    src={embed.src}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="VSL TikTok Shop OS"
                  />
                )}
                {embed.type === 'video' && (
                  <video src={embed.src} controls className="w-full h-full object-cover" />
                )}
                {embed.type === 'none' && (
                  <div className="p-6 text-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-full tiktok-gradient mx-auto flex items-center justify-center shadow-lg">
                      <Play size={28} className="text-white ml-1" />
                    </div>
                    <div>
                      <p className="font-bold th-text text-sm sm:text-base">
                        Espaço pronto para o seu Vídeo de Vendas (VSL)
                      </p>
                      <p className="text-xs th-muted mt-1">
                        Cole o link do seu vídeo do YouTube, Vimeo, PandaVideo ou MP4 na aba{' '}
                        <strong className="text-primary">&ldquo;Criar / Configurar VSL&rdquo;</strong> acima, ou teste o sistema ao vivo agora.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        onClick={() => setVslTab('create')}
                        className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
                      >
                        + Colocar meu Vídeo VSL
                      </button>
                      <button
                        onClick={onOpenApp}
                        className="px-4 py-2 rounded-xl th-surface border th-border text-xs font-bold hover:border-primary/50"
                      >
                        Testar App Ao Vivo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <a
                  href={waUrl('Plano TikTok Shop (R$ 120/mês)')}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold transition-all"
                >
                  <MessageCircle size={16} /> {vslConfig.ctaText}
                </a>
                <button
                  onClick={onOpenApp}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl th-surface2 border th-border text-xs font-bold hover:border-primary/50"
                >
                  <ExternalLink size={14} className="text-primary" /> Abrir Demonstração Interativa
                </button>
              </div>
            </div>
          ) : (
            /* ABA CRIAR / CONFIGURAR VSL */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Video size={15} className="text-primary" />
                  <h3 className="font-bold text-sm th-text">1. Configurar Vídeo & Chamada</h3>
                </div>

                <div>
                  <label className="block text-xs th-muted font-semibold mb-1">
                    Link do Vídeo VSL (YouTube, Vimeo, Loom ou MP4)
                  </label>
                  <input
                    className="th-input text-xs"
                    placeholder="Ex: https://www.youtube.com/watch?v=SEU_VIDEO"
                    value={vslConfig.videoUrl}
                    onChange={e => setVslConfig(c => ({ ...c, videoUrl: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-xs th-muted font-semibold mb-1">Título acima da VSL</label>
                  <input
                    className="th-input text-xs"
                    value={vslConfig.headline}
                    onChange={e => setVslConfig(c => ({ ...c, headline: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-xs th-muted font-semibold mb-1">Texto do Botão abaixo do Vídeo</label>
                  <input
                    className="th-input text-xs"
                    value={vslConfig.ctaText}
                    onChange={e => setVslConfig(c => ({ ...c, ctaText: e.target.value }))}
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleSaveVsl}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
                  >
                    <Check size={14} /> Salvar & Visualizar VSL
                  </button>
                  <button
                    onClick={copyVslLink}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl th-surface2 border th-border text-xs font-bold hover:border-primary/40"
                  >
                    <Copy size={13} /> {copiedVslLink ? 'Link Copiado!' : 'Copiar Link com VSL'}
                  </button>
                </div>

                {savedToast && (
                  <p className="text-xs text-emerald-500 font-semibold">✓ VSL salva e atualizada na página!</p>
                )}
              </div>

              {/* Roteiro pronto para gravar VSL */}
              <div className="th-surface2 border th-border rounded-2xl p-4 space-y-2.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold th-text">
                      <FileText size={14} className="text-secondary" /> 2. Roteiro Pronto para Gravar (75s)
                    </span>
                    <button
                      onClick={copyScript}
                      className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Copy size={12} /> {copiedScript ? 'Copiado!' : 'Copiar Roteiro'}
                    </button>
                  </div>
                  <pre className="text-[11px] th-muted whitespace-pre-wrap font-sans leading-relaxed max-h-60 overflow-y-auto">
                    {VSL_SCRIPT_TEMPLATE}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* VANTAGENS DO PRODUTO */}
      <section id="vantagens" className="px-4 sm:px-6 py-14 border-t th-border th-surface">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Vantagens na prática
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold th-text">
              Tudo que sua loja TikTok Shop precisa em um só lugar
            </h2>
            <p className="text-sm th-muted">
              Feito para lojistas, vendedores de Live e marcas que querem lucrar de verdade sem perder tempo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {VANTAGENS.map(v => (
              <div key={v.title} className="th-card p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl tiktok-pill flex items-center justify-center text-primary">
                  <v.icon size={20} />
                </div>
                <h3 className="font-bold text-base th-text">{v.title}</h3>
                <p className="text-xs sm:text-sm th-muted leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANO COM ERP EXPLICADINHO PARA LEIGO */}
      <section id="erp" className="px-4 sm:px-6 py-14 border-t th-border">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold">
              EXPLICADO SEM COMPLICAÇÃO
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold th-text">
              O que o Plano com ERP faz pela sua empresa?
            </h2>
            <p className="text-sm th-muted">
              Mesmo que você nunca tenha usado um sistema na vida, entenda em 4 passos simples como o ERP organiza o seu dinheiro:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ERP_LAYMAN_PILLARS.map(item => (
              <div key={item.step} className="th-card p-5 flex items-start gap-4">
                <div className="w-9 h-9 rounded-full bg-primary text-white font-black text-sm flex items-center justify-center flex-shrink-0">
                  {item.step}
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm sm:text-base th-text">{item.title}</h3>
                  <p className="text-xs sm:text-sm th-muted leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANOS E PREÇOS (R$ 120/mês Mensal / Anual + Plano ERP) */}
      <section id="precos" className="px-4 sm:px-6 py-16 border-t th-border th-surface">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Planos e Preços Transparentes
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold th-text">
              Comece hoje a organizar seu TikTok Shop
            </h2>
            <p className="text-sm th-muted">
              Escolha entre o plano mensal flexível ou economize 2 meses grátis no plano anual.
            </p>

            {/* Toggle Mensal / Anual */}
            <div className="flex items-center justify-center gap-3 pt-3">
              <span className={`text-xs sm:text-sm font-bold ${billing === 'monthly' ? 'th-text' : 'th-muted'}`}>
                Mensal
              </span>
              <button
                onClick={() => setBilling(b => (b === 'monthly' ? 'annual' : 'monthly'))}
                className={`relative w-14 h-7 rounded-full transition-colors ${
                  billing === 'annual' ? 'bg-primary' : 'bg-slate-600'
                }`}
                aria-label="Alternar cobrança mensal ou anual"
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                    billing === 'annual' ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className={`text-xs sm:text-sm font-bold flex items-center gap-1.5 ${billing === 'annual' ? 'th-text' : 'th-muted'}`}>
                Anual
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-extrabold">
                  2 meses grátis
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* PLANO 1: TIKTOK SHOP APP + PC (R$ 120/mês) */}
            <div className="th-card p-6 sm:p-7 flex flex-col justify-between border-2 border-primary/60 shadow-xl relative">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-primary/15 text-primary text-[11px] font-extrabold uppercase">
                    Mais Procurado
                  </span>
                  <span className="text-xs th-muted font-medium">App + PC</span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold th-text">TikTok Shop Essencial</h3>
                  <p className="text-xs sm:text-sm th-muted mt-1">
                    Ideal para quem vende em Lives, Vídeos e Afiliados e quer controle total no celular e PC.
                  </p>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold th-muted">R$</span>
                    <span className="text-5xl font-black th-text">
                      {billing === 'monthly' ? essMonthly : essAnnualMonthly}
                    </span>
                    <span className="text-sm th-muted">/mês</span>
                  </div>
                  <p className="text-xs th-muted mt-1">
                    {billing === 'annual'
                      ? `R$ ${(essAnnualMonthly * 12).toLocaleString('pt-BR')}/ano · Economia de R$ ${(essMonthly - essAnnualMonthly) * 12}/ano`
                      : 'Sem fidelidade · Cancele quando quiser'}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2 border-t th-border">
                  {[
                    'Dashboard com Lucro Líquido Real (desconta 6% + afiliado)',
                    'Caixa Rápido / Live Checkout no Celular e PC',
                    'Catálogo de Produtos com Margem Automática',
                    'Controle de Pedidos com Status e Rastreio',
                    'Estoque Automático com Alerta de Reposição',
                    'CRM Simples de Clientes & Criadores + WhatsApp',
                    'Aplicativo Instalável (Android, iPhone e PC)',
                  ].map(feat => (
                    <li key={feat} className="flex items-start gap-2 th-text">
                      <Check size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 space-y-2.5">
                <a
                  href={waUrl(`Plano TikTok Shop Essencial (${billing === 'monthly' ? 'R$ 120/mês' : 'Anual R$ 97/mês'})`)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-extrabold text-sm hover:bg-primary/90 transition-all"
                >
                  <MessageCircle size={16} /> Assinar por {billing === 'monthly' ? 'R$ 120/mês' : 'R$ 97/mês'}
                </a>
                <button
                  onClick={onOpenApp}
                  className="w-full py-2.5 rounded-xl th-surface2 border th-border text-xs font-bold th-text hover:border-primary/40"
                >
                  Testar esse plano ao vivo agora
                </button>
              </div>
            </div>

            {/* PLANO 2: TIKTOK SHOP + ERP COMPLETO SOLUTION MATH */}
            <div className="th-card p-6 sm:p-7 flex flex-col justify-between border th-border">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-[11px] font-extrabold uppercase">
                    Com ERP Completo
                  </span>
                  <span className="text-xs th-muted font-medium">Empresa Completa</span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold th-text">TikTok Shop + ERP Solution Math</h3>
                  <p className="text-xs sm:text-sm th-muted mt-1">
                    Para operações em crescimento que querem financeiro DRE, equipe, comissões e relatórios gerenciais.
                  </p>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold th-muted">R$</span>
                    <span className="text-5xl font-black th-text">
                      {billing === 'monthly' ? erpMonthly : erpAnnualMonthly}
                    </span>
                    <span className="text-sm th-muted">/mês</span>
                  </div>
                  <p className="text-xs th-muted mt-1">
                    {billing === 'annual'
                      ? `R$ ${(erpAnnualMonthly * 12).toLocaleString('pt-BR')}/ano · Setup VIP incluso`
                      : 'Treinamento ao vivo da equipe incluso'}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm pt-2 border-t th-border">
                  {[
                    'Tudo do Plano TikTok Shop Essencial (R$ 120/mês)',
                    'ERP Financeiro Fácil: Fluxo de Caixa + Contas a Pagar/Receber',
                    'DRE Automático (Receita, Custos, Despesas e Lucro Mensal)',
                    'Gestão de Equipe, Metas e Comissões por Vendedor',
                    'Múltiplos Usuários (Dono, Caixa, Estoque, Gestor)',
                    'Relatórios Executivos em PDF para sócios e contador',
                    'Suporte Prioritário via WhatsApp Solution Math',
                  ].map(feat => (
                    <li key={feat} className="flex items-start gap-2 th-text">
                      <Check size={16} className="text-secondary flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 space-y-2.5">
                <a
                  href={waUrl(`Plano TikTok Shop + ERP Completo (${billing === 'monthly' ? 'R$ 247/mês' : 'Anual R$ 197/mês'})`)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all"
                >
                  <Zap size={16} /> Quero o Plano com ERP
                </a>
                <a
                  href={waUrl('Dúvida sobre o Plano com ERP')}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full block text-center py-2.5 rounded-xl th-surface2 border th-border text-xs font-bold th-muted hover:th-text"
                >
                  Tirar dúvida com consultor
                </a>
              </div>
            </div>
          </div>

          <p className="text-center text-xs th-muted flex items-center justify-center gap-2">
            <ShieldCheck size={15} className="text-emerald-500" />
            Garantia incondicional de 7 dias · Implantação assistida pela Solution Math
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 sm:px-6 py-14 border-t th-border">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl sm:text-3xl font-extrabold th-text flex items-center justify-center gap-2">
              <HelpCircle size={22} className="text-primary" /> Dúvidas Frequentes
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={f.q} className="th-card overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left font-bold text-xs sm:text-sm th-text"
                  >
                    <span>{f.q}</span>
                    {open ? <ChevronUp size={16} className="text-primary flex-shrink-0" /> : <ChevronDown size={16} className="th-muted flex-shrink-0" />}
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs sm:text-sm th-muted leading-relaxed border-t th-border pt-3">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER COM NOSSA LOGO OFFICIAL SOLUTION MATH */}
      <footer className="mt-auto border-t th-border th-surface px-4 sm:px-6 py-10">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <img
              src="./logo.jpg"
              alt="Solution Math Logo Oficial"
              className="w-14 h-14 rounded-2xl object-cover border th-border shadow-md flex-shrink-0"
            />
            <div>
              <p className="text-sm sm:text-base font-extrabold th-text">
                Solution Math Tecnologia Empresarial
              </p>
              <p className="text-xs th-muted mt-0.5">
                Produto oficial desenvolvido e operado por <strong>Solution Math</strong> · TikTok Shop OS & ERP
              </p>
              <p className="text-[11px] text-primary font-semibold mt-0.5">
                © {new Date().getFullYear()} Solution Math — Todos os direitos reservados
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onOpenApp}
              className="px-4 py-2 rounded-xl th-surface2 border th-border text-xs font-bold th-text hover:border-primary/40"
            >
              Acessar Sistema (App + PC)
            </button>
            <a
              href={waUrl('Atendimento Solution Math')}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              <MessageCircle size={14} /> WhatsApp Comercial
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
