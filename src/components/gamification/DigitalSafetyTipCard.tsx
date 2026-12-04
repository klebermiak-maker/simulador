import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, RefreshCw, ShieldCheck } from 'lucide-react';

interface SafetyTip {
  id: string;
  topic: string;
  title: string;
  message: string;
}

const DIGITAL_SAFETY_TIPS: SafetyTip[] = [
  {
    id: 'dados-pessoais',
    topic: 'Privacidade',
    title: 'Seus dados são um tesouro',
    message:
      'Nunca escreva seu nome completo, endereço, telefone ou o nome da sua escola em sites desconhecidos.',
  },
  {
    id: 'cadeado-seguro',
    topic: 'Navegação',
    title: 'Olhe sempre o cadeado na barra',
    message:
      'Antes de clicar ou digitar, confira se o endereço tem o cadeado verde e pertence aos sites da escola.',
  },
  {
    id: 'premios-falsos',
    topic: 'Atenção a armadilhas',
    title: 'Desconfie de prêmios grátis',
    message:
      'Mensagens prometendo jogos, celulares ou moedas grátis costumam ser armadilhas para enganar crianças.',
  },
  {
    id: 'senhas-secretas',
    topic: 'Senhas',
    title: 'Senha é igual chave de casa',
    message:
      'Não compartilhe suas senhas com colegas ou estranhos na internet. Apenas pais ou responsáveis devem saber.',
  },
  {
    id: 'respeito-online',
    topic: 'Cidadania',
    title: 'Gentileza também vale na tela',
    message:
      'Fale com as pessoas na internet com o mesmo respeito e educação que você usa na sala de aula.',
  },
  {
    id: 'downloads-adulto',
    topic: 'Proteção do aparelho',
    title: 'Downloads só com um adulto',
    message:
      'Nunca clique para baixar arquivos ou aplicativos sem pedir permissão antes ao professor ou responsável.',
  },
  {
    id: 'pedir-ajuda',
    topic: 'Apoio',
    title: 'Viu algo estranho? Chame ajuda!',
    message:
      'Se aparecer uma imagem assustadora ou uma mensagem esquisita, feche a página e avise um adulto de confiança.',
  },
  {
    id: 'pausa-telas',
    topic: 'Bem-estar',
    title: 'Faça pausas para descansar os olhos',
    message:
      'Aprender no computador é ótimo, mas lembre de beber água, alongar o corpo e brincar longe das telas também.',
  },
];

function pickRandomIndex(excludeIndex?: number): number {
  if (DIGITAL_SAFETY_TIPS.length <= 1) return 0;
  let next = Math.floor(Math.random() * DIGITAL_SAFETY_TIPS.length);
  while (next === excludeIndex) {
    next = Math.floor(Math.random() * DIGITAL_SAFETY_TIPS.length);
  }
  return next;
}

export const DigitalSafetyTipCard: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [tipIndex, setTipIndex] = useState<number>(() => pickRandomIndex());

  // Surgimento aleatório suave após breve pausa inicial e reaparecimento periódico com nova dica
  useEffect(() => {
    const initialDelay = 1200 + Math.floor(Math.random() * 1800);
    const showTimer = window.setTimeout(() => {
      setVisible(true);
    }, initialDelay);
    return () => window.clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    // Quando oculto ("Entendi"), ressurge aleatoriamente depois com uma nova dica
    if (!visible) {
      const respawnDelay = 20000 + Math.floor(Math.random() * 16000);
      const timer = window.setTimeout(() => {
        setTipIndex((prev) => pickRandomIndex(prev));
        setVisible(true);
      }, respawnDelay);
      return () => window.clearTimeout(timer);
    }

    // Quando visível, alterna suavemente para outra dica aleatória após um intervalo natural
    const rotateDelay = 30000 + Math.floor(Math.random() * 18000);
    const rotateTimer = window.setTimeout(() => {
      setTipIndex((prev) => pickRandomIndex(prev));
    }, rotateDelay);
    return () => window.clearTimeout(rotateTimer);
  }, [visible, tipIndex]);

  const handleNextTip = useCallback(() => {
    setTipIndex((prev) => pickRandomIndex(prev));
  }, []);

  const tip = DIGITAL_SAFETY_TIPS[tipIndex];

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.aside
          key={tip.id}
          aria-label="Dica de Segurança Digital"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-teal-200 bg-teal-50/75 p-3.5 text-slate-900"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-teal-800">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="truncate">Dica de Segurança Digital</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700/85 font-medium shrink-0">{tip.topic}</span>
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900 leading-snug">
            {tip.title}
          </h3>

          <p className="mt-1 text-xs text-slate-700 leading-relaxed">{tip.message}</p>

          <div className="mt-3 pt-2.5 border-t border-teal-200/70 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleNextTip}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-teal-200 text-xs font-semibold text-teal-900 hover:bg-teal-100/70 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Outra dica</span>
            </button>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Entendi</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
