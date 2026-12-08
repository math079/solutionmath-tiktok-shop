import React, { useState } from 'react';
import {
  Play, Check, ArrowRight, Smartphone, Monitor, ShieldCheck,
  TrendingUp, Package, Users, Zap, MessageCircle, Sparkles,
  HelpCircle, ChevronDown, ChevronUp, BarChart3, Radio,
  ExternalLink, X, CreditCard, Lock, CheckCircle2, Store
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { tiktokStoreService } from '../services/tiktokStoreService';

interface LandingPageProps {
  onOpenApp: () => void;
}

const WHATSAPP_NUMBER = '5511963384058';

/**
 * ═══════════════════════════════════════════════════════
 * CONFIGURAÇÃO DA VSL (Edite apenas a linha videoUrl abaixo)
 * Cole seu link do YouTube, Vimeo, Loom ou MP4 direto.
 * Se ficar vazio (''), exibe o Preview Interativo da Loja.
 * ═══════════════════════════════════════════════════════
 */
const VSL_CONFIG = {
  videoUrl: '',
  headline: 'Descubra como enxergar seu Lucro Real no TikTok Shop em 30 segundos',
  subheadline: 'Sem planilhas chatas: veja quanto sobra no bolso depois de pagar produto, taxa da plataforma e comissão de afiliado.',
  ctaText: 'Quero Começar por R$ 120/mês',
};

function convertToEmbedUrl(rawUrl: string): { type: 'iframe' | 'video' | 'none'; src: string } {
  const url = rawUrl.trim();
  if (!url) return { type: 'none', src: '' };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) return { type: 'video', src: url };

  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };

  if (url.includes('loom.com/share/')) return { type: 'iframe', src: url.replace('/share/', '/embed/') };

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
    a: 'Sim! Criamos o sistema justamente para quem quer praticidade sem termos difíceis. Você configura sua loja em 1 minuto colocando nome, @ e suas taxas, e o sistema já faz toda a conta sozinho.',
  },
  {
    q: 'Qual a diferença entre o Plano Essencial (R$ 120/mês) e o Plano Pro com ERP Completo?',
    a: 'O Plano Essencial (R$ 120/mês no mensal ou R$ 97/mês no anual) traz toda a operação TikTok Shop: Dashboard de Lucro, Caixa Live, Produtos com Taxa/Afiliado, Pedidos, Estoque e CRM. Já o Plano Pro com ERP Completo adiciona Financeiro DRE completo, Contas a Pagar/Receber, Controle de Equipe/Comissões e relatórios em PDF.',
  },
  {
    q: 'Funciona no meu celular Android, iPhone e no PC?',
    a: 'Sim! Ele abre direto no navegador do computador e também pode ser instalado como aplicativo no Android e no iPhone sem ocupar memória.',
  },
  {
    q: 'Posso configurar minha loja e testar na prática agora?',
    a: 'Com certeza! Clique em "Testar Sistema Ao Vivo" ou escolha seu plano abaixo para ativar e já abrir o app configurado com os dados da sua operação.',
  },
];

const LandingPage: React.FC<LandingPageProps> = ({ onOpenApp }) => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Checkout & Auto-Onboarding State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlanKey, setSelectedPlanKey] = useState<'essencial' | 'erp'>('essencial');
  const [paymentChoice, setPaymentChoice] = useState<'PIX' | 'Cartão'>('PIX');
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'confirmed'>('form');
  const [checkoutForm, setCheckoutForm] = useState({
    ownerName: '',
    storeName: '',
    tiktokHandle: '',
    whatsapp: '',
    platformFeePct: '6',
    affiliatePct: '10',
    packagingCost: '4.50',
  });

  const urlParams = new URLSearchParams(window.location.search);
  const effectiveVideoUrl = urlParams.get('vsl') || VSL_CONFIG.videoUrl;
  const embed = convertToEmbedUrl(effectiveVideoUrl);

  const essMonthly = 120;
  const essAnnualMonthly = 97;
  const erpMonthly = 247;
  const erpAnnualMonthly = 197;

  const activePrice =
    selectedPlanKey === 'essencial'
      ? billing === 'monthly'
        ? essMonthly
        : essAnnualMonthly
      : billing === 'monthly'
      ? erpMonthly
      : erpAnnualMonthly;

  const activePlanLabel =
    selectedPlanKey === 'essencial'
      ? `TikTok Shop Essencial (${billing === 'monthly' ? 'R$ 120/mês' : 'Anual R$ 97/mês'})`
      : `TikTok Shop + ERP Solution Math (${billing === 'monthly' ? 'R$ 247/mês' : 'Anual R$ 197/mês'})`;

  const openCheckout = (plan: 'essencial' | 'erp') => {
    setSelectedPlanKey(plan);
    setCheckoutStep('form');
    setCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutForm.storeName.trim() || !checkoutForm.whatsapp.trim()) return;

    const cleanHandle = checkoutForm.tiktokHandle.trim()
      ? checkoutForm.tiktokHandle.trim().startsWith('@')
        ? checkoutForm.tiktokHandle.trim()
        : `@${checkoutForm.tiktokHandle.trim()}`
      : '@minhaloja.tiktok';

    // Automação: já grava as configurações reais da operação no App do cliente
    tiktokStoreService.saveOperationConfig(
      {
        storeName: checkoutForm.storeName.trim(),
        tiktokHandle: cleanHandle,
        ownerName: checkoutForm.ownerName.trim() || 'Empreendedor',
        whatsapp: checkoutForm.whatsapp.trim(),
        defaultPlatformFeePct: parseFloat(checkoutForm.platformFeePct) || 6,
        defaultAffiliatePct: parseFloat(checkoutForm.affiliatePct) || 10,
        packagingCostPerOrder: parseFloat(checkoutForm.packagingCost) || 0,
        planName: activePlanLabel,
        onboardingCompleted: true,
      },
      true
    );

    setCheckoutStep('confirmed');
  };

  const whatsappCheckoutHref = () => {
    const msg = encodeURIComponent(
      `Olá! Quero ativar minha assinatura do *${activePlanLabel}*.\n\n` +
        `• Loja: ${checkoutForm.storeName}\n` +
        `• TikTok: ${checkoutForm.tiktokHandle || 'Não informado'}\n` +
        `• Responsável: ${checkoutForm.ownerName || 'Cliente'}\n` +
        `• WhatsApp: ${checkoutForm.whatsapp}\n` +
        `• Forma de pagamento: ${paymentChoice}\n` +
        `• Taxas configuradas: ${checkoutForm.platformFeePct}% plataforma / ${checkoutForm.affiliatePct}% afiliado`
    );
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
  };

  const waSupportHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Olá! Vim pela página do TikTok Shop OS (Solution Math) e gostaria de tirar uma dúvida sobre os planos.'
  )}`;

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
            <a href="#apresentacao" className="hover:text-primary transition-colors">Como Funciona</a>
            <a href="#vantagens" className="hover:text-primary transition-colors">Vantagens</a>
            <a href="#erp" className="hover:text-primary transition-colors">Plano ERP Simples</a>
            <a href="#precos" className="hover:text-primary transition-colors">Preços</a>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <ThemeToggle />
            <button
              onClick={onOpenApp}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl th-surface2 border th-border text-xs font-bold hover:border-primary/50 transition-all whitespace-nowrap"
            >
              <Smartphone size={14} className="text-primary" />
              <span>Testar App</span>
            </button>
            <button
              onClick={() => openCheckout('essencial')}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all shadow-sm whitespace-nowrap"
            >
              <span>Assinar R$ 120/mês</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden px-4 sm:px-6 pt-10 pb-10 sm:pt-16 sm:pb-14">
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
            <button
              onClick={() => openCheckout('essencial')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-primary text-white font-extrabold text-sm hover:bg-primary/90 transition-all pulse-neon"
            >
              <span>Começar Agora (R$ 120/mês)</span>
              <ArrowRight size={16} />
            </button>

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
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Configurado em 1 minuto</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Garantia de 7 dias</span>
          </div>
        </div>
      </section>

      {/* VSL PLAYER OU SHOWCASE INTERATIVO (ZERO ELEMENTOS DE EDIÇÃO VISÍVEIS PARA VISITANTES) */}
      <section id="apresentacao" className="px-4 sm:px-6 pb-16">
        <div className="max-w-4xl mx-auto th-card p-4 sm:p-6 shadow-xl border-t-4 border-t-primary space-y-5">
          {embed.type !== 'none' ? (
            <>
              <div className="text-center space-y-1.5">
                <h2 className="text-lg sm:text-2xl font-extrabold th-text">{VSL_CONFIG.headline}</h2>
                <p className="text-xs sm:text-sm th-muted">{VSL_CONFIG.subheadline}</p>
              </div>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden th-surface2 border th-border">
                {embed.type === 'iframe' ? (
                  <iframe
                    src={embed.src}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Apresentação TikTok Shop OS"
                  />
                ) : (
                  <video src={embed.src} controls className="w-full h-full object-cover" />
                )}
              </div>
            </>
          ) : (
            /* Showcase Visual Limpo (quando o vídeo VSL ainda não foi inserido em VSL_CONFIG.videoUrl) */
            <div className="space-y-5">
              <div className="text-center space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-500">
                  <Play size={11} /> Visão Real do Sistema por Dentro
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold th-text">{VSL_CONFIG.headline}</h2>
                <p className="text-xs sm:text-sm th-muted max-w-2xl mx-auto">{VSL_CONFIG.subheadline}</p>
              </div>

              {/* Simulação Limpa do Painel */}
              <div className="rounded-2xl th-surface2 border th-border p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b th-border pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold th-muted ml-2">TikTok Shop OS · Painel Ao Vivo</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-500">● Live Shop Ativa</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="th-card p-3.5">
                    <p className="text-[10px] th-muted uppercase font-bold">Vendas Hoje (GMV)</p>
                    <p className="text-lg sm:text-xl font-black th-text mt-0.5">R$ 2.480</p>
                    <p className="text-[10px] text-primary font-semibold">19 pedidos hoje</p>
                  </div>
                  <div className="th-card p-3.5">
                    <p className="text-[10px] th-muted uppercase font-bold">Taxas + Afiliados</p>
                    <p className="text-lg sm:text-xl font-black text-rose-400 mt-0.5">- R$ 396</p>
                    <p className="text-[10px] th-muted">Descontado automático</p>
                  </div>
                  <div className="th-card p-3.5 border-emerald-500/40">
                    <p className="text-[10px] th-muted uppercase font-bold">Lucro Líquido Real</p>
                    <p className="text-lg sm:text-xl font-black text-emerald-500 mt-0.5">R$ 1.294</p>
                    <p className="text-[10px] text-emerald-500 font-semibold">Margem livre: 52,1%</p>
                  </div>
                  <div className="th-card p-3.5">
                    <p className="text-[10px] th-muted uppercase font-bold">Alertas Estoque</p>
                    <p className="text-lg sm:text-xl font-black text-amber-500 mt-0.5">2 SKUs</p>
                    <p className="text-[10px] th-muted">Aviso antes de zerar</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              onClick={() => openCheckout('essencial')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold transition-all"
            >
              <Zap size={16} /> {VSL_CONFIG.ctaText}
            </button>
            <button
              onClick={onOpenApp}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl th-surface2 border th-border text-xs font-bold hover:border-primary/50"
            >
              <ExternalLink size={14} className="text-primary" /> Abrir Demonstração Interativa
            </button>
          </div>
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
                    'Dashboard com Lucro Líquido Real (desconta taxa + afiliado)',
                    'Caixa Rápido / Live Checkout no Celular e PC',
                    'Catálogo de Produtos com Margem Automática',
                    'Controle de Pedidos com Status e Rastreio',
                    'Estoque Automático com Alerta de Reposição',
                    'CRM Simples de Clientes & Criadores + WhatsApp',
                    'Configuração automática com as taxas da sua operação',
                  ].map(feat => (
                    <li key={feat} className="flex items-start gap-2 th-text">
                      <Check size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 space-y-2.5">
                <button
                  onClick={() => openCheckout('essencial')}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-extrabold text-sm hover:bg-primary/90 transition-all"
                >
                  <Zap size={16} /> Assinar por {billing === 'monthly' ? 'R$ 120/mês' : 'R$ 97/mês'}
                </button>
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
                <button
                  onClick={() => openCheckout('erp')}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all"
                >
                  <Zap size={16} /> Assinar Plano com ERP ({billing === 'monthly' ? 'R$ 247/mês' : 'R$ 197/mês'})
                </button>
                <a
                  href={waSupportHref}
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

      {/* FOOTER COM NOSSA LOGO OFICIAL SOLUTION MATH */}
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
              href={waSupportHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              <MessageCircle size={14} /> WhatsApp Comercial
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL DE CHECKOUT INTUITIVO + PRÉ-CONFIGURAÇÃO AUTOMÁTICA DO APP */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="th-card w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b th-border">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                  <Store size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base th-text">
                    {checkoutStep === 'form' ? 'Ativar Conta & Configurar Loja' : 'Pedido Registrado & App Pronto!'}
                  </h3>
                  <p className="text-[11px] th-muted">{activePlanLabel}</p>
                </div>
              </div>
              <button onClick={() => setCheckoutOpen(false)} className="th-muted hover:text-rose-500">
                <X size={18} />
              </button>
            </div>

            {checkoutStep === 'form' ? (
              <form onSubmit={handleCheckoutSubmit} className="p-5 space-y-4">
                {/* Seletor de plano rápido */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPlanKey('essencial')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPlanKey === 'essencial'
                        ? 'border-primary bg-primary/10'
                        : 'th-surface2 th-border'
                    }`}
                  >
                    <p className="text-xs font-bold th-text">Essencial (App + PC)</p>
                    <p className="text-sm font-black text-primary">
                      R$ {billing === 'monthly' ? essMonthly : essAnnualMonthly}/mês
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPlanKey('erp')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPlanKey === 'erp'
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'th-surface2 th-border'
                    }`}
                  >
                    <p className="text-xs font-bold th-text">Completo + ERP</p>
                    <p className="text-sm font-black text-emerald-500">
                      R$ {billing === 'monthly' ? erpMonthly : erpAnnualMonthly}/mês
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs th-muted font-semibold mb-1">Nome da sua Loja *</label>
                    <input
                      required
                      className="th-input text-xs"
                      placeholder="Ex: Glow Store Brasil"
                      value={checkoutForm.storeName}
                      onChange={e => setCheckoutForm(f => ({ ...f, storeName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs th-muted font-semibold mb-1">@ da Loja no TikTok</label>
                    <input
                      className="th-input text-xs"
                      placeholder="Ex: @glowstore.br"
                      value={checkoutForm.tiktokHandle}
                      onChange={e => setCheckoutForm(f => ({ ...f, tiktokHandle: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs th-muted font-semibold mb-1">Seu Nome</label>
                    <input
                      className="th-input text-xs"
                      placeholder="Ex: João Silva"
                      value={checkoutForm.ownerName}
                      onChange={e => setCheckoutForm(f => ({ ...f, ownerName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs th-muted font-semibold mb-1">Seu WhatsApp *</label>
                    <input
                      required
                      className="th-input text-xs"
                      placeholder="(11) 99999-8888"
                      value={checkoutForm.whatsapp}
                      onChange={e => setCheckoutForm(f => ({ ...f, whatsapp: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Configuração automática da operação */}
                <div className="p-3.5 rounded-xl th-surface2 border th-border space-y-2.5">
                  <p className="text-[11px] font-bold th-text uppercase tracking-wide">
                    Configuração Automática da Operação (já sobe pro seu App):
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] th-muted font-semibold mb-1">Taxa TikTok %</label>
                      <input
                        type="number"
                        step="0.5"
                        className="th-input text-xs py-1.5"
                        value={checkoutForm.platformFeePct}
                        onChange={e => setCheckoutForm(f => ({ ...f, platformFeePct: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] th-muted font-semibold mb-1">Afiliado %</label>
                      <input
                        type="number"
                        step="0.5"
                        className="th-input text-xs py-1.5"
                        value={checkoutForm.affiliatePct}
                        onChange={e => setCheckoutForm(f => ({ ...f, affiliatePct: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] th-muted font-semibold mb-1">Embalagem R$</label>
                      <input
                        type="number"
                        step="0.5"
                        className="th-input text-xs py-1.5"
                        value={checkoutForm.packagingCost}
                        onChange={e => setCheckoutForm(f => ({ ...f, packagingCost: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Pagamento */}
                <div>
                  <label className="block text-xs th-muted font-semibold mb-1.5">Como prefere pagar?</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['PIX', 'Cartão'] as const).map(pm => (
                      <button
                        type="button"
                        key={pm}
                        onClick={() => setPaymentChoice(pm)}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                          paymentChoice === pm
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'th-surface2 th-text th-border'
                        }`}
                      >
                        {pm === 'PIX' ? <Zap size={14} /> : <CreditCard size={14} />}
                        {pm === 'PIX' ? 'PIX (Liberação Imediata)' : 'Cartão de Crédito'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Lock size={15} /> Finalizar por R$ {activePrice}/mês e Configurar Meu App
                </button>
              </form>
            ) : (
              <div className="p-6 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 mx-auto flex items-center justify-center">
                  <CheckCircle2 size={30} />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-lg font-extrabold th-text">
                    Sua loja &ldquo;{checkoutForm.storeName}&rdquo; já foi configurada!
                  </h4>
                  <p className="text-xs th-muted leading-relaxed">
                    Suas taxas ({checkoutForm.platformFeePct}% TikTok + {checkoutForm.affiliatePct}% afiliado + R$ {checkoutForm.packagingCost} embalagem) já estão salvas no sistema. Agora finalize o pagamento para liberar seu acesso oficial:
                  </p>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={whatsappCheckoutHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all"
                  >
                    <MessageCircle size={16} /> 1. Pagar via {paymentChoice} e Ativar no WhatsApp
                  </a>
                  <button
                    onClick={() => {
                      setCheckoutOpen(false);
                      onOpenApp();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary/15 text-primary font-bold text-xs hover:bg-primary/25 transition-all"
                  >
                    <Smartphone size={15} /> 2. Abrir Meu App Já Configurado Agora →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
