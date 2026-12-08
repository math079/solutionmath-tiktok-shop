import React from 'react';
import {
  CheckCircle2, Circle, ArrowRight, Sparkles, ChevronDown,
  ChevronUp, PlayCircle, MessageCircle, X
} from 'lucide-react';
import { StoreView } from './StoreShell';

export interface TutorialStepDef {
  id: string;
  view: StoreView;
  title: string;
  valuePitch: string;
  actionHint: string;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    id: 'dashboard',
    view: 'dashboard',
    title: '1. Enxergar o Lucro Real',
    valuePitch: 'Veja quanto sobra de verdade no bolso após descontar taxa do TikTok, comissão de afiliado e custo do produto.',
    actionHint: 'Confira o card "Lucro Líquido Mês" e a barra de Meta abaixo.',
  },
  {
    id: 'settings',
    view: 'settings',
    title: '2. Configurar sua Operação',
    valuePitch: 'Cadastre suas taxas uma única vez para que o sistema calcule suas margens sozinho em todas as telas.',
    actionHint: 'Altere o nome da loja ou taxas e clique em "Salvar Operação".',
  },
  {
    id: 'pdv',
    view: 'pdv',
    title: '3. Simular Venda de Live',
    valuePitch: 'Em 3 toques no celular ou PC você registra um pedido e já vê o lucro líquido verde antes de fechar.',
    actionHint: 'Toque em um produto acima e clique em "Registrar Venda".',
  },
  {
    id: 'inventory',
    view: 'inventory',
    title: '4. Estoque Baixando Sozinho',
    valuePitch: 'Nunca mais pause um vídeo viral por furo de estoque: toda venda dá baixa automática e gera alerta.',
    actionHint: 'Veja a saída automática na lista "Movimentações Recentes".',
  },
  {
    id: 'crm',
    view: 'crm',
    title: '5. Converter no CRM + WhatsApp',
    valuePitch: 'Não perca ninguém que comentou na Live ou pediu no Direct: organize o funil e chame com 1 clique.',
    actionHint: 'Mova um contato com as setas ou clique em "Concluir".',
  },
];

interface DemoTutorialProps {
  currentView: StoreView;
  completedIds: string[];
  collapsed: boolean;
  hidden: boolean;
  onToggleCollapse: () => void;
  onHide: () => void;
  onGoToStep: (step: TutorialStepDef) => void;
  onMarkDone: (id: string) => void;
  onBackToOffer?: () => void;
}

const DemoTutorial: React.FC<DemoTutorialProps> = ({
  currentView,
  completedIds,
  collapsed,
  hidden,
  onToggleCollapse,
  onHide,
  onGoToStep,
  onMarkDone,
  onBackToOffer,
}) => {
  if (hidden) return null;

  const doneCount = completedIds.length;
  const allDone = doneCount >= TUTORIAL_STEPS.length;

  // Encontra o passo atual baseado na view ou no próximo pendente
  const activeStep =
    TUTORIAL_STEPS.find(s => s.view === currentView) ||
    TUTORIAL_STEPS.find(s => !completedIds.includes(s.id)) ||
    TUTORIAL_STEPS[0];

  const activeIdx = TUTORIAL_STEPS.findIndex(s => s.id === activeStep.id);
  const nextStep = TUTORIAL_STEPS[activeIdx + 1];
  const isActiveDone = completedIds.includes(activeStep.id);

  const waUrl = `https://wa.me/5511963384058?text=${encodeURIComponent(
    'Olá! Concluí o tutorial da demonstração do TikTok Shop OS e quero assinar para minha loja!'
  )}`;

  return (
    <div className="mb-4 th-card border-l-4 border-l-primary shadow-md overflow-hidden">
      {/* Top Bar do Tutorial */}
      <div className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 th-surface2 border-b th-border">
        <div className="flex items-center gap-2 min-w-0">
          <PlayCircle size={16} className="text-primary flex-shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold th-text truncate">
            Tutorial Prático ({doneCount}/{TUTORIAL_STEPS.length})
          </span>
          <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold">
            {allDone ? 'Concluído!' : activeStep.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={onToggleCollapse}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg th-surface border th-border text-[11px] font-bold th-muted hover:th-text"
          >
            {collapsed ? (
              <>
                <span>Abrir Guia</span>
                <ChevronDown size={13} />
              </>
            ) : (
              <>
                <span>Minimizar</span>
                <ChevronUp size={13} />
              </>
            )}
          </button>
          <button
            onClick={onHide}
            className="p-1 rounded-lg th-muted hover:text-rose-500"
            title="Fechar tutorial"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Stepper Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TUTORIAL_STEPS.map(step => {
              const done = completedIds.includes(step.id);
              const isCurrent = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  onClick={() => onGoToStep(step)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all ${
                    isCurrent
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : done
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                      : 'th-surface2 th-muted th-border hover:border-primary/40'
                  }`}
                >
                  {done ? <CheckCircle2 size={13} /> : <Circle size={12} />}
                  <span>{step.title}</span>
                </button>
              );
            })}
          </div>

          {allDone ? (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-extrabold text-emerald-500 flex items-center gap-1.5">
                  <Sparkles size={15} /> Tour concluído! Você viu na prática o controle total da operação.
                </p>
                <p className="text-[11px] th-muted">
                  Ative agora para sua loja a partir de R$ 120/mês com suporte na implantação.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {onBackToOffer && (
                  <button
                    onClick={onBackToOffer}
                    className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90"
                  >
                    Ver Planos (R$ 120/mês)
                  </button>
                )}
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                >
                  <MessageCircle size={13} /> Ativar no WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl th-surface2 border th-border">
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold th-text">
                  {activeStep.title} — <span className="font-normal th-muted">{activeStep.valuePitch}</span>
                </p>
                <p className="text-[11px] text-primary font-semibold">
                  👉 O que fazer agora: {activeStep.actionHint}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {!isActiveDone && (
                  <button
                    onClick={() => {
                      onMarkDone(activeStep.id);
                      if (nextStep) onGoToStep(nextStep);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 whitespace-nowrap"
                  >
                    <span>{nextStep ? 'Concluir & Próximo' : 'Finalizar Tour'}</span>
                    <ArrowRight size={13} />
                  </button>
                )}
                {isActiveDone && nextStep && (
                  <button
                    onClick={() => onGoToStep(nextStep)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 whitespace-nowrap"
                  >
                    <span>Próximo Passo</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DemoTutorial;
