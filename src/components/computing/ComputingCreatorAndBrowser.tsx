import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Cpu,
  ExternalLink,
  FileText,
  HardDrive,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { InteractiveActivityConfig } from '../../types/browser';

interface AdvancedActivityProps {
  config: InteractiveActivityConfig;
  onSolved: (message: string) => void;
  onAnnounce: (msg: string) => void;
}

// ============================================================================
// 1. EF03CO07 — DUAS INTERFACES DE NAVEGADOR + DUAS BUSCAS INTERNAS
// ============================================================================
const BrowserResearchActivity: React.FC<{
  targetKeyword: string;
  successMessage: string;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({ targetKeyword, successMessage, onSolved, onAnnounce }) => {
  const [browserStyle, setBrowserStyle] = useState<'classico' | 'escolar-compacto'>('classico');
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [hasSecondTab, setHasSecondTab] = useState(false);

  const [tab1Query, setTab1Query] = useState('');
  const [tab1View, setTab1View] = useState<'busca' | 'lista' | 'artigo'>('busca');
  const [tab2Query, setTab2Query] = useState('');
  const [tab2View, setTab2View] = useState<'busca' | 'lista' | 'artigo'>('busca');

  const [stepsDone, setStepsDone] = useState({
    searchedSchool: false,
    openedResult: false,
    returnedToList: false,
    switchedInterface: false,
    consultedEncyclopediaNewTab: false,
  });

  const checkAllDone = (next: typeof stepsDone) => {
    if (
      next.searchedSchool &&
      next.openedResult &&
      next.returnedToList &&
      next.switchedInterface &&
      next.consultedEncyclopediaNewTab
    ) {
      onSolved(successMessage);
    }
  };

  const handleTab1Search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tab1Query.trim()) return;
    setTab1View('lista');
    const next = { ...stepsDone, searchedSchool: true };
    setStepsDone(next);
    onAnnounce('Busca Escolar concluída. Agora abra o resultado adequado.');
    checkAllDone(next);
  };

  const handleTab2Search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tab2Query.trim()) return;
    setTab2View('lista');
    onAnnounce('Resultados da Busca na Enciclopédia carregados. Abra o verbete para concluir.');
  };

  return (
    <div className="space-y-4">
      {/* Checklist de Etapas Registradas */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
        <p className="text-xs font-bold text-slate-800">Etapas registradas da pesquisa (EF03CO07):</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {[
            { ok: stepsDone.searchedSchool, label: `1. Pesquisar “${targetKeyword}” na Busca Escolar` },
            { ok: stepsDone.openedResult, label: '2. Abrir o resultado adequado na lista' },
            { ok: stepsDone.returnedToList, label: '3. Clicar em Voltar para retornar à lista' },
            { ok: stepsDone.switchedInterface, label: '4. Experimentar a segunda interface de navegador' },
            { ok: stepsDone.consultedEncyclopediaNewTab, label: '5. Abrir Nova Guia e consultar a Busca na Enciclopédia' },
          ].map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${s.ok ? 'text-emerald-600' : 'text-slate-300'}`}
              />
              <span className={s.ok ? 'text-slate-900 font-semibold' : 'text-slate-600'}>
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Alternar Interface de Navegador Simulado */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">Interface do navegador simulado:</span>
        <div className="inline-flex rounded-lg bg-slate-100 p-1 gap-1">
          <button
            type="button"
            onClick={() => setBrowserStyle('classico')}
            className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold ${
              browserStyle === 'classico' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-700'
            }`}
          >
            Navegador 1: Clássico
          </button>
          <button
            type="button"
            onClick={() => {
              setBrowserStyle('escolar-compacto');
              const next = { ...stepsDone, switchedInterface: true };
              setStepsDone(next);
              onAnnounce('Interface alterada para Navegador 2: Escolar Compacto.');
              checkAllDone(next);
            }}
            className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold ${
              browserStyle === 'escolar-compacto' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-700'
            }`}
          >
            Navegador 2: Escolar Compacto
          </button>
        </div>
      </div>

      {/* Janela do Navegador Simulado */}
      <div
        className={`rounded-2xl border-2 overflow-hidden ${
          browserStyle === 'classico' ? 'border-slate-300 bg-white' : 'border-teal-600 bg-teal-50/20'
        }`}
      >
        {/* Barra de Guias */}
        <div
          className={`px-3 pt-2 flex items-center gap-1.5 border-b ${
            browserStyle === 'classico' ? 'bg-slate-100 border-slate-200' : 'bg-teal-900 text-white border-teal-800'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTabIdx(0)}
            className={`min-h-[36px] px-3 py-1 rounded-t-lg text-xs font-semibold ${
              activeTabIdx === 0
                ? 'bg-white text-slate-900'
                : browserStyle === 'classico'
                  ? 'bg-slate-200 text-slate-700'
                  : 'bg-teal-800 text-teal-100'
            }`}
          >
            Guia 1: Busca Escolar
          </button>

          {hasSecondTab ? (
            <button
              type="button"
              onClick={() => setActiveTabIdx(1)}
              className={`min-h-[36px] px-3 py-1 rounded-t-lg text-xs font-semibold ${
                activeTabIdx === 1
                  ? 'bg-white text-slate-900'
                  : browserStyle === 'classico'
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-teal-800 text-teal-100'
              }`}
            >
              Guia 2: Busca na Enciclopédia
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setHasSecondTab(true);
                setActiveTabIdx(1);
                onAnnounce('Nova guia aberta com a Busca na Enciclopédia.');
              }}
              className={`min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold mb-1 ${
                browserStyle === 'classico'
                  ? 'bg-blue-700 text-white hover:bg-blue-800'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Nova Guia (Enciclopédia)
            </button>
          )}
        </div>

        {/* Conteúdo da Guia Ativa */}
        <div className="p-4 bg-white space-y-3">
          {activeTabIdx === 0 ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <button
                  type="button"
                  disabled={tab1View === 'busca'}
                  onClick={() => {
                    if (tab1View === 'artigo') {
                      setTab1View('lista');
                      const next = { ...stepsDone, returnedToList: true };
                      setStepsDone(next);
                      onAnnounce('Voltou para a lista de resultados da Busca Escolar.');
                      checkAllDone(next);
                    } else {
                      setTab1View('busca');
                    }
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
                <span className="text-xs font-mono text-slate-500">https://busca.escola</span>
              </div>

              <form onSubmit={handleTab1Search} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={tab1Query}
                  onChange={(e) => setTab1Query(e.target.value)}
                  placeholder={`Digite a palavra-chave: ${targetKeyword}`}
                  aria-label="Pesquisar na Busca Escolar"
                  className="flex-1 min-w-[180px] min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-lg bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  Buscar na Escola
                </button>
              </form>

              {tab1View === 'lista' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-600">Resultados na Busca Escolar para “{tab1Query}”:</p>
                  <div className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-blue-800">Guia Escolar dos Biomas do Brasil</p>
                      <p className="text-xs text-slate-600">Fonte escolar explicando Amazônia, Cerrado, Pantanal e Mata Atlântica.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTab1View('artigo');
                        const next = { ...stepsDone, openedResult: true };
                        setStepsDone(next);
                        onAnnounce('Resultado aberto. Agora clique em Voltar para retornar à lista.');
                        checkAllDone(next);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shrink-0"
                    >
                      Abrir resultado
                    </button>
                  </div>
                </div>
              )}

              {tab1View === 'artigo' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-800">Página aberta na Busca Escolar</p>
                  <h4 className="font-display text-base font-bold text-slate-900">Guia Escolar dos Biomas do Brasil</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Os biomas são grandes conjuntos de ecossistemas com clima, solo, plantas e animais característicos. Agora clique em <strong>Voltar</strong> para retornar à lista e depois consulte outra fonte em Nova Guia.
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-amber-800">Busca na Enciclopédia Kids</span>
                <span className="text-xs font-mono text-slate-500">https://enciclopedia.escola</span>
              </div>

              <form onSubmit={handleTab2Search} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={tab2Query}
                  onChange={(e) => setTab2Query(e.target.value)}
                  placeholder={`Pesquise "${targetKeyword}" na Enciclopédia`}
                  aria-label="Pesquisar na Enciclopédia"
                  className="flex-1 min-w-[180px] min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-lg bg-amber-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  Buscar na Enciclopédia
                </button>
              </form>

              {tab2View === 'lista' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-amber-900">Verbete da Enciclopédia: Biomas Brasileiros</p>
                    <p className="text-xs text-slate-700">Segunda fonte independente com mapa e fauna de cada região.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab2View('artigo');
                      const next = { ...stepsDone, consultedEncyclopediaNewTab: true };
                      setStepsDone(next);
                      onAnnounce('Segunda fonte consultada na Enciclopédia Kids!');
                      checkAllDone(next);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-semibold shrink-0"
                  >
                    Abrir verbete
                  </button>
                </div>
              )}

              {tab2View === 'artigo' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="text-sm font-bold text-emerald-900">Verbete consultado com sucesso!</p>
                  <p className="mt-1 text-xs text-slate-700">
                    Você comparou informações entre a Busca Escolar e a Enciclopédia usando uma nova guia.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CRIAÇÃO DIGITAL (EF03CO08, EF04CO06, EF05CO09, EF05CO10)
// ============================================================================
const DigitalCreatorActivity: React.FC<{
  mode: 'two-formats' | 'text-and-slides' | 'license-credits' | 'work-before-after';
  theme: string;
  successMessage: string;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({ mode, theme, successMessage, onSolved, onAnnounce }) => {
  // EF03CO08
  const [cardTitle, setCardTitle] = useState('Feche a torneira ao escovar os dentes!');
  const [cardIcon, setCardIcon] = useState<'gota' | 'folha' | 'planeta'>('gota');
  const [storyScene1, setStoryScene1] = useState('A turma percebeu uma torneira pingando no pátio.');
  const [storyScene2, setStoryScene2] = useState('Eles fecharam o registro e avisaram a equipe da escola.');
  const [storyScene3, setStoryScene3] = useState('A escola economizou água e criou cartazes educativos!');
  const [previewOpened, setPreviewOpened] = useState(false);

  // EF04CO06
  const [noticeTitle, setNoticeTitle] = useState('Aviso: Semana da Reciclagem');
  const [noticeBody, setNoticeBody] = useState('Tragam papel e garrafas limpas na sexta-feira às 9h.');
  const [slideOrder, setSlideOrder] = useState([
    'Slide 2: Separar papel, plástico e orgânicos',
    'Slide 1: Capa — Semana da Reciclagem na Escola',
    'Slide 3: Encerramento — Vamos cuidar do planeta!',
  ]);
  const [activeSlidePreview, setActiveSlidePreview] = useState(0);

  // EF05CO09
  const LICENSE_RESOURCES = [
    { id: 'img-ok', type: 'Imagem', title: 'Foto da Floresta Amazônica', author: 'Clara Lima', license: 'CC BY (uso livre com crédito)', allowed: true },
    { id: 'img-no', type: 'Imagem', title: 'Ilustração comercial bloqueada', author: 'Estúdio X', license: 'Todos os direitos reservados (proibido copiar)', allowed: false },
    { id: 'txt-ok', type: 'Texto', title: 'Resumo sobre o Cerrado', author: 'Enciclopédia Aberta Escolar', license: 'Domínio Público Educativo', allowed: true },
    { id: 'aud-ok', type: 'Áudio', title: 'Som de pássaros na mata', author: 'Projeto Sons Livres', license: 'CC BY-SA (livre com crédito)', allowed: true },
  ];
  const [pickedResources, setPickedResources] = useState<string[]>([]);
  const [licenseFeedback, setLicenseFeedback] = useState('');

  // EF05CO10
  const [selectedBenefit, setSelectedBenefit] = useState('');
  const [selectedChallenge, setSelectedChallenge] = useState('');

  if (mode === 'two-formats') {
    return (
      <div className="space-y-4">
        <p className="text-xs font-semibold text-slate-600">Tema: {theme}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <h4 className="font-display text-sm font-bold text-slate-900">Formato 1: Cartão Visual</h4>
            <label className="block text-xs font-semibold text-slate-700">
              Escolha ou edite a frase principal:
              <input
                type="text"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {(['gota', 'folha', 'planeta'] as const).map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setCardIcon(ic)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border ${
                    cardIcon === ic ? 'bg-blue-700 text-white border-blue-700' : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  Símbolo: {ic}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <h4 className="font-display text-sm font-bold text-slate-900">Formato 2: História em 3 Cenas</h4>
            <label className="block text-xs text-slate-700">
              Cena 1 (Início):
              <input
                type="text"
                value={storyScene1}
                onChange={(e) => setStoryScene1(e.target.value)}
                className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </label>
            <label className="block text-xs text-slate-700">
              Cena 2 (Ação):
              <input
                type="text"
                value={storyScene2}
                onChange={(e) => setStoryScene2(e.target.value)}
                className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </label>
            <label className="block text-xs text-slate-700">
              Cena 3 (Final):
              <input
                type="text"
                value={storyScene3}
                onChange={(e) => setStoryScene3(e.target.value)}
                className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setPreviewOpened(true);
            onAnnounce('Prévia dos dois formatos digitais aberta com sucesso.');
            onSolved(successMessage);
          }}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
        >
          Gerar Prévia dos Dois Formatos
        </button>

        {previewOpened && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="rounded-xl bg-blue-800 text-white p-4 flex flex-col justify-between">
              <span className="text-[11px] font-mono text-sky-200">PRÉVIA · CARTÃO VISUAL ({cardIcon.toUpperCase()})</span>
              <p className="mt-2 font-display text-lg font-bold leading-snug">{cardTitle}</p>
              <span className="mt-3 text-xs text-sky-200">Campanha Escolar · {theme}</span>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
              <span className="text-[11px] font-mono text-slate-500">PRÉVIA · HISTÓRIA EM IMAGENS</span>
              <ol className="space-y-1.5 text-xs text-slate-800">
                <li><strong>Quadro 1:</strong> {storyScene1}</li>
                <li><strong>Quadro 2:</strong> {storyScene2}</li>
                <li><strong>Quadro 3:</strong> {storyScene3}</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'text-and-slides') {
    const moveSlide = (index: number, delta: number) => {
      const target = index + delta;
      if (target < 0 || target >= slideOrder.length) return;
      const copy = [...slideOrder];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      setSlideOrder(copy);
    };
    const isOrderedCorrectly =
      slideOrder[0].startsWith('Slide 1') &&
      slideOrder[1].startsWith('Slide 2') &&
      slideOrder[2].startsWith('Slide 3');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-700" />
              Editor de Texto (Aviso Escolar)
            </h4>
            <label className="block text-xs font-semibold text-slate-700">
              Título do aviso:
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Texto do aviso:
              <textarea
                rows={3}
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-xs"
              />
            </label>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <h4 className="font-display text-sm font-bold text-slate-900">Ordenar Cenas dos Slides (1 → 2 → 3)</h4>
            <div className="space-y-2">
              {slideOrder.map((slide, idx) => (
                <div key={slide} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-medium text-slate-800">{idx + 1}º: {slide}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSlide(idx, -1)}
                      className="min-h-[34px] px-2 rounded-md border border-slate-300 bg-white text-xs font-semibold disabled:opacity-35"
                    >
                      Subir
                    </button>
                    <button
                      type="button"
                      disabled={idx === slideOrder.length - 1}
                      onClick={() => moveSlide(idx, 1)}
                      className="min-h-[34px] px-2 rounded-md border border-slate-300 bg-white text-xs font-semibold disabled:opacity-35"
                    >
                      Descer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isOrderedCorrectly) {
              onAnnounce('Organize os slides na ordem 1, 2 e 3 antes de gerar a prévia final.');
              return;
            }
            setPreviewOpened(true);
            onSolved(successMessage);
          }}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
        >
          Ver Prévia do Aviso e dos Slides
        </button>

        {!isOrderedCorrectly && (
          <p className="text-xs text-amber-800">
            Dica: coloque o Slide 1 (Capa) em primeiro, o Slide 2 no meio e o Slide 3 por último.
          </p>
        )}

        {previewOpened && (
          <div className="rounded-2xl border border-emerald-200 bg-slate-900 text-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-sky-300">
              <span>Prévia da Apresentação ({activeSlidePreview + 1}/3)</span>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveSlidePreview(i)}
                    className={`min-h-[32px] px-2.5 rounded-md text-xs font-semibold ${
                      activeSlidePreview === i ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Cena {i + 1}
                  </button>
                ))}
              </div>
            </div>
            <p className="font-display text-lg font-bold">{slideOrder[activeSlidePreview]}</p>
            <div className="rounded-xl bg-white/10 p-3 text-xs text-slate-200">
              <strong>{noticeTitle}:</strong> {noticeBody}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'license-credits') {
    const toggleRes = (id: string) => {
      setPickedResources((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
      setLicenseFeedback('');
    };

    const handleVerifyCredits = () => {
      const pickedObjs = LICENSE_RESOURCES.filter((r) => pickedResources.includes(r.id));
      const hasForbidden = pickedObjs.some((r) => !r.allowed);
      const allowedCount = pickedObjs.filter((r) => r.allowed).length;
      if (hasForbidden) {
        const msg = 'Atenção: você incluiu um item com “Todos os direitos reservados”. Remova-o para respeitar a licença!';
        setLicenseFeedback(msg);
        onAnnounce(msg);
        return;
      }
      if (allowedCount < 3) {
        const msg = 'Selecione os 3 recursos liberados (imagem, texto e áudio) para montar os créditos completos.';
        setLicenseFeedback(msg);
        onAnnounce(msg);
        return;
      }
      setPreviewOpened(true);
      setLicenseFeedback('');
      onSolved(successMessage);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LICENSE_RESOURCES.map((res) => {
            const active = pickedResources.includes(res.id);
            return (
              <button
                key={res.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleRes(res.id)}
                className={`text-left rounded-xl border p-3.5 transition-colors ${
                  active ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-semibold text-slate-500">{res.type} · {res.author}</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{res.title}</p>
                <p className="mt-1 text-xs font-mono text-slate-700">Licença: {res.license}</p>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleVerifyCredits}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
        >
          Conferir Licenças e Montar Créditos
        </button>

        {licenseFeedback && <p className="text-xs font-semibold text-rose-700">{licenseFeedback}</p>}

        {previewOpened && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/60 p-4 space-y-1.5 text-xs text-slate-800">
            <p className="font-display text-sm font-bold text-emerald-950">Quadro de Créditos da Produção ({theme})</p>
            {LICENSE_RESOURCES.filter((r) => r.allowed).map((r) => (
              <p key={r.id}>
                • <strong>{r.type}:</strong> “{r.title}” — Autoria: {r.author} ({r.license}).
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }

  // mode === 'work-before-after' (EF05CO10)
  const benefits = [
    'Encontrar livros e dados em poucos segundos no catálogo digital',
    'Fazer o trabalho ficar sempre sem energia elétrica',
  ];
  const challenges = [
    'Necessidade de treinamento e cuidado com cópias de segurança dos arquivos',
    'Nenhuma pessoa precisa aprender nada novo',
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="font-bold text-slate-900">Antes da tecnologia digital</p>
          <p className="mt-1 text-slate-700 leading-relaxed">
            Na biblioteca escolar, cada empréstimo era anotado à mão em fichas de papel guardadas em gavetas. Procurar um livro levava vários minutos.
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
          <p className="font-bold text-blue-950">Depois da mudança tecnológica</p>
          <p className="mt-1 text-slate-700 leading-relaxed">
            O catálogo digital busca por título ou autor em segundos e controla datas de devolução, exigindo treinamento da equipe e manutenção dos aparelhos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-800">1. Escolha um benefício real:</p>
          {benefits.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setSelectedBenefit(b)}
              className={`w-full min-h-[44px] text-left rounded-xl border p-3 text-xs ${
                selectedBenefit === b ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950' : 'border-slate-200 bg-white'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-800">2. Escolha um desafio real:</p>
          {challenges.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedChallenge(c)}
              className={`w-full min-h-[44px] text-left rounded-xl border p-3 text-xs ${
                selectedChallenge === c ? 'border-amber-700 bg-amber-50 font-semibold text-amber-950' : 'border-slate-200 bg-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (selectedBenefit === benefits[0] && selectedChallenge === challenges[0]) {
            setPreviewOpened(true);
            onSolved(successMessage);
          } else {
            onAnnounce('Revise suas escolhas: selecione um benefício verdadeiro e um desafio verdadeiro da mudança tecnológica.');
          }
        }}
        className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
      >
        Montar Cartão Comparativo
      </button>

      {previewOpened && (
        <div className="rounded-xl border border-emerald-300 bg-white p-4 space-y-2 text-xs">
          <p className="font-display text-sm font-bold text-slate-900">Cartão Criado: Tecnologia no Trabalho</p>
          <p className="text-emerald-800"><strong>Benefício:</strong> {selectedBenefit}</p>
          <p className="text-amber-900"><strong>Desafio:</strong> {selectedChallenge}</p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. PIXELS & RGB (EF04CO04 e EF04CO05)
// ============================================================================
const PixelRgbActivity: React.FC<{
  mode: 'code-reconstruct' | 'rgb-paint';
  gridSize: number;
  targetCode: string;
  successMessage: string;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({ mode, gridSize, targetCode, successMessage, onSolved, onAnnounce }) => {
  const emptyGrid = () => Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
  const [grid, setGrid] = useState<string[][]>(emptyGrid);
  const [savedCode, setSavedCode] = useState<string>('');
  const [rgb, setRgb] = useState({ r: 37, g: 99, b: 235 });
  const [didReconstruct, setDidReconstruct] = useState(false);

  const activeHex = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => {
          if (ri !== r || ci !== c) return val;
          if (mode === 'code-reconstruct') {
            return val ? '' : '1';
          }
          return val ? '' : activeHex;
        })
      )
    );
  };

  const currentBinaryCode = grid
    .map((row) => row.map((v) => (v ? '1' : '0')).join(''))
    .join('/');

  const paintedCount = grid.flat().filter(Boolean).length;

  const handleSaveCode = () => {
    if (paintedCount < 3) {
      onAnnounce('Pinte pelo menos 3 quadradinhos antes de salvar o código.');
      return;
    }
    setSavedCode(currentBinaryCode);
    onAnnounce('Código da imagem salvo na memória simulada. Agora limpe e reconstrua!');
  };

  const handleReconstruct = (codeToUse: string) => {
    if (mode === 'code-reconstruct') {
      const rows = codeToUse.split('/');
      const next = Array.from({ length: gridSize }, (_, ri) =>
        Array.from({ length: gridSize }, (__, ci) => (rows[ri]?.[ci] === '1' ? '1' : ''))
      );
      setGrid(next);
      setDidReconstruct(true);
      onSolved(successMessage);
    } else {
      // Reconstrói flor colorida RGB a partir do código
      const next = emptyGrid();
      targetCode.split(';').forEach((token) => {
        const [colorKey, coords] = token.split(':');
        const [r, c] = coords.split(',').map(Number);
        if (next[r] && next[r][c] !== undefined) {
          next[r][c] = colorKey === 'Y' ? 'rgb(245, 158, 11)' : 'rgb(22, 163, 74)';
        }
      });
      setGrid(next);
      setDidReconstruct(true);
      onSolved(successMessage);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Grade de Pixels */}
        <div className="space-y-2">
          <div
            className="grid gap-1.5 max-w-[260px]"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
            role="grid"
            aria-label={`Malha de pixels ${gridSize} por ${gridSize}`}
          >
            {grid.map((row, ri) =>
              row.map((cell, ci) => (
                <button
                  key={`${ri}-${ci}`}
                  type="button"
                  onClick={() => toggleCell(ri, ci)}
                  aria-label={`Pixel linha ${ri + 1}, coluna ${ci + 1}, ${cell ? 'pintado' : 'vazio'}`}
                  style={{
                    backgroundColor: cell
                      ? mode === 'code-reconstruct'
                        ? '#1d4ed8'
                        : cell
                      : '#ffffff',
                  }}
                  className="aspect-square min-h-[42px] rounded-md border border-slate-300 font-mono text-xs font-bold flex items-center justify-center text-white"
                >
                  {mode === 'code-reconstruct' ? (cell ? '1' : '0') : ''}
                </button>
              ))
            )}
          </div>
          <p className="text-xs text-slate-600">
            Pixels pintados: <span className="font-mono tabular-nums font-bold">{paintedCount}</span>
          </p>
        </div>

        {/* Controles */}
        <div className="space-y-3">
          {mode === 'rgb-paint' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Misturador de Luz RGB</span>
                <span
                  className="inline-flex items-center gap-2 text-xs font-mono"
                  aria-label={`Cor atual RGB ${rgb.r}, ${rgb.g}, ${rgb.b}`}
                >
                  <span
                    className="w-6 h-6 rounded-md border border-slate-400 inline-block"
                    style={{ backgroundColor: activeHex }}
                  />
                  ({rgb.r}, {rgb.g}, {rgb.b})
                </span>
              </div>
              {([
                { key: 'r' as const, label: 'Vermelho (R)', color: 'accent-rose-600' },
                { key: 'g' as const, label: 'Verde (G)', color: 'accent-emerald-600' },
                { key: 'b' as const, label: 'Azul (B)', color: 'accent-blue-600' },
              ]).map((ch) => (
                <label key={ch.key} className="block text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>{ch.label}</span>
                    <span className="font-mono tabular-nums">{rgb[ch.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={rgb[ch.key]}
                    onChange={(e) => setRgb((prev) => ({ ...prev, [ch.key]: Number(e.target.value) }))}
                    className={`w-full ${ch.color}`}
                  />
                </label>
              ))}
            </div>
          )}

          {mode === 'code-reconstruct' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
              <p className="text-xs font-bold text-slate-700">Código atual da malha (0 = vazio, 1 = pintado):</p>
              <p className="font-mono text-xs text-blue-900 break-all bg-white rounded-lg p-2 border border-slate-200">
                {currentBinaryCode}
              </p>
              {savedCode && (
                <p className="text-xs text-emerald-700 font-semibold">Código salvo pronto para reconstrução!</p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {mode === 'code-reconstruct' && (
              <button
                type="button"
                onClick={handleSaveCode}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                1. Salvar código
              </button>
            )}
            <button
              type="button"
              onClick={() => setGrid(emptyGrid())}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar malha
            </button>
            <button
              type="button"
              onClick={() => handleReconstruct(savedCode || targetCode)}
              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
            >
              {mode === 'code-reconstruct'
                ? savedCode
                  ? '2. Reconstruir do código salvo'
                  : 'Reconstruir imagem exemplo'
                : 'Reconstruir desenho do código RGB'}
            </button>
          </div>
          {didReconstruct && (
            <p className="text-xs font-semibold text-emerald-800">
              Imagem reconstruída com sucesso a partir do código!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. GRAFO DA ESCOLA COM LISTA TEXTUAL DE CONEXÕES (EF05CO02)
// ============================================================================
const GraphBuilderActivity: React.FC<{
  nodes: { id: string; label: string; x: number; y: number }[];
  initialEdges: { from: string; to: string; open: boolean }[];
  startNodeId: string;
  endNodeId: string;
  blockedEdgeFrom: string;
  blockedEdgeTo: string;
  successMessage: string;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({
  nodes,
  initialEdges,
  startNodeId,
  endNodeId,
  blockedEdgeFrom,
  blockedEdgeTo,
  successMessage,
  onSolved,
  onAnnounce,
}) => {
  const [edges, setEdges] = useState(initialEdges);
  const [routeResult, setRouteResult] = useState<string[] | null>(null);

  const getNodeLabel = (id: string) => nodes.find((n) => n.id === id)?.label || id;

  const toggleEdge = (idx: number) => {
    setEdges((prev) => prev.map((e, i) => (i === idx ? { ...e, open: !e.open } : e)));
    setRouteResult(null);
  };

  const findShortestPath = () => {
    const queue: string[][] = [[startNodeId]];
    const visited = new Set<string>([startNodeId]);
    while (queue.length > 0) {
      const path = queue.shift()!;
      const last = path[path.length - 1];
      if (last === endNodeId) return path;
      edges.forEach((e) => {
        if (!e.open) return;
        const neighbor = e.from === last ? e.to : e.to === last ? e.from : null;
        if (neighbor && !visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      });
    }
    return null;
  };

  const handleTestRoute = () => {
    const blockedEdge = edges.find(
      (e) =>
        (e.from === blockedEdgeFrom && e.to === blockedEdgeTo) ||
        (e.from === blockedEdgeTo && e.to === blockedEdgeFrom)
    );
    const path = findShortestPath();
    setRouteResult(path);

    if (!path) {
      onAnnounce('Não existe rota aberta entre Entrada e Laboratório! Reabra pelo menos um caminho.');
      return;
    }

    if (blockedEdge && !blockedEdge.open) {
      onAnnounce(`Nova rota encontrada sem passar pela aresta fechada: ${path.map(getNodeLabel).join(' até ')}.`);
      onSolved(successMessage);
    } else {
      onAnnounce(
        `Rota atual: ${path.map(getNodeLabel).join(' → ')}. Agora feche a conexão ${getNodeLabel(blockedEdgeFrom)} ↔ ${getNodeLabel(blockedEdgeTo)} e teste novamente!`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Grafo SVG */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-bold text-slate-700 mb-2">
            Mapa do Grafo ({nodes.length} vértices · {edges.filter((e) => e.open).length} arestas abertas)
          </p>
          <svg
            viewBox="0 0 380 220"
            role="img"
            aria-label="Grafo dos locais da escola ligando Entrada, Pátio, Biblioteca e Laboratório"
            className="w-full h-48 bg-white rounded-lg border border-slate-200"
          >
            {edges.map((e, idx) => {
              const a = nodes.find((n) => n.id === e.from)!;
              const b = nodes.find((n) => n.id === e.to)!;
              const inRoute =
                routeResult &&
                routeResult.some(
                  (nodeId, i) =>
                    (nodeId === e.from && routeResult[i + 1] === e.to) ||
                    (nodeId === e.to && routeResult[i + 1] === e.from)
                );
              return (
                <line
                  key={idx}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={!e.open ? '#cbd5e1' : inRoute ? '#059669' : '#334155'}
                  strokeWidth={inRoute ? 5 : 3}
                  strokeDasharray={e.open ? undefined : '6 5'}
                />
              );
            })}
            {nodes.map((n) => (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="22" fill="#1d4ed8" stroke="#ffffff" strokeWidth="3" />
                <text
                  x={n.x}
                  y={n.y + 36}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Lista Textual Acessível das Conexões */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-800">Lista textual das conexões (arestas):</p>
          <ul className="space-y-1.5">
            {edges.map((e, idx) => (
              <li
                key={`${e.from}-${e.to}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-800">
                  {getNodeLabel(e.from)} ↔ {getNodeLabel(e.to)}{' '}
                  <span className={e.open ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                    ({e.open ? 'Aberta' : 'Fechada'})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleEdge(idx)}
                  className="min-h-[34px] px-2.5 py-1 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold shrink-0"
                >
                  {e.open ? 'Fechar' : 'Abrir'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleTestRoute}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
        >
          Testar rota: Entrada → Laboratório
        </button>

        {routeResult && (
          <p className="text-xs font-semibold text-emerald-800">
            Rota encontrada: {routeResult.map(getNodeLabel).join(' → ')}
          </p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5. SISTEMA OPERACIONAL & ARMAZENAMENTO LOCAL VS REMOTO (EF05CO06 e EF05CO07)
// ============================================================================
const OsStorageSimActivity: React.FC<{
  mode: 'local-vs-remote' | 'os-coordinator';
  successMessage: string;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({ mode, successMessage, onSolved, onAnnounce }) => {
  const [localFiles, setLocalFiles] = useState<string[]>([]);
  const [remoteFiles, setRemoteFiles] = useState<string[]>([]);
  const [viewingDevice, setViewingDevice] = useState<'pc1' | 'pc2'>('pc1');

  const [osSteps, setOsSteps] = useState({
    program: false,
    file: false,
    device: false,
  });

  if (mode === 'local-vs-remote') {
    const saveLocal = () => {
      if (!localFiles.includes('desenho_ciencias.png')) {
        setLocalFiles((prev) => [...prev, 'desenho_ciencias.png']);
        onAnnounce('Arquivo salvo em Neste dispositivo (Computador 1).');
      }
    };
    const saveRemote = () => {
      if (!remoteFiles.includes('apresentacao_biomas.slides')) {
        setRemoteFiles((prev) => [...prev, 'apresentacao_biomas.slides']);
        onAnnounce('Arquivo salvo em Armazenamento remoto (nuvem escolar).');
      }
    };
    const handleSwitchPc2 = () => {
      setViewingDevice('pc2');
      if (localFiles.length > 0 && remoteFiles.length > 0) {
        onSolved(successMessage);
      } else {
        onAnnounce('Salve um arquivo em cada pasta primeiro para comparar no Computador 2.');
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveLocal}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
          >
            <HardDrive className="w-4 h-4" />
            Salvar em “Neste dispositivo”
          </button>
          <button
            type="button"
            onClick={saveRemote}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold"
          >
            <Cloud className="w-4 h-4" />
            Salvar em “Armazenamento remoto”
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
          <span className="text-xs font-semibold text-slate-700">Ver arquivos a partir de:</span>
          <button
            type="button"
            onClick={() => setViewingDevice('pc1')}
            className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold border ${
              viewingDevice === 'pc1' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-800 border-slate-300'
            }`}
          >
            Computador 1 (onde salvou)
          </button>
          <button
            type="button"
            onClick={handleSwitchPc2}
            className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold border ${
              viewingDevice === 'pc2' ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-slate-800 border-slate-300'
            }`}
          >
            Computador 2 (outra sala)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-slate-700" />
              Neste dispositivo ({viewingDevice === 'pc1' ? 'PC 1' : 'PC 2'})
            </p>
            {viewingDevice === 'pc1' ? (
              localFiles.length ? (
                <ul className="mt-2 space-y-1 font-mono text-slate-800">
                  {localFiles.map((f) => <li key={f}>• {f} (disponível offline)</li>)}
                </ul>
              ) : (
                <p className="mt-2 text-slate-500">Pasta vazia.</p>
              )
            ) : (
              <p className="mt-2 text-amber-800">
                Nenhum arquivo do PC 1 aparece aqui! Arquivos salvos só no dispositivo ficam apenas no aparelho original.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
            <p className="font-bold text-blue-950 flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-blue-700" />
              Armazenamento remoto (Nuvem Escolar)
            </p>
            {remoteFiles.length ? (
              <ul className="mt-2 space-y-1 font-mono text-blue-900">
                {remoteFiles.map((f) => (
                  <li key={f}>
                    • {f} (acessível no {viewingDevice === 'pc1' ? 'PC 1' : 'PC 2'} pela rede!)
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-slate-500">Pasta remota vazia.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // mode === 'os-coordinator' (EF05CO07)
  const triggerOsTask = (key: 'program' | 'file' | 'device', log: string) => {
    const next = { ...osSteps, [key]: true };
    setOsSteps(next);
    onAnnounce(log);
    if (next.program && next.file && next.device) {
      onSolved(successMessage);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
          <Cpu className="w-5 h-5 text-blue-700" />
          <span>Painel do Sistema Operacional (Mediador Central)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() =>
              triggerOsTask(
                'program',
                'Sistema Operacional reservou memória e abriu o programa Editor de Texto.'
              )
            }
            className={`min-h-[82px] rounded-xl border p-3 text-left text-xs transition-colors ${
              osSteps.program ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-white hover:bg-slate-100'
            }`}
          >
            <p className="font-bold text-slate-900">1. Abrir Programa</p>
            <p className="mt-1 text-slate-600">
              {osSteps.program
                ? 'Feito: o SO alocou memória e exibiu a janela do Editor.'
                : 'Clique para pedir ao SO que abra o Editor de Texto.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerOsTask(
                'file',
                'Sistema Operacional localizou a pasta Documentos e leu o arquivo relatorio.txt.'
              )
            }
            className={`min-h-[82px] rounded-xl border p-3 text-left text-xs transition-colors ${
              osSteps.file ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-white hover:bg-slate-100'
            }`}
          >
            <p className="font-bold text-slate-900">2. Acessar Arquivo</p>
            <p className="mt-1 text-slate-600">
              {osSteps.file
                ? 'Feito: o SO buscou o arquivo na pasta e verificou permissões.'
                : 'Clique para pedir ao SO que leia um arquivo salvo.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerOsTask(
                'device',
                'Sistema Operacional enviou os dados pelo driver para a impressora conectada.'
              )
            }
            className={`min-h-[82px] rounded-xl border p-3 text-left text-xs transition-colors ${
              osSteps.device ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-white hover:bg-slate-100'
            }`}
          >
            <p className="font-bold text-slate-900 flex items-center gap-1">
              <Printer className="w-3.5 h-3.5" />
              3. Usar Dispositivo
            </p>
            <p className="mt-1 text-slate-600">
              {osSteps.device
                ? 'Feito: o SO traduziu o pedido para a impressora conectada.'
                : 'Clique para pedir ao SO que imprima na impressora.'}
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. DETETIVE DE FONTES E NOTÍCIAS (EF04CO08 e EF05CO08)
// ============================================================================
const SourceDetectiveActivity: React.FC<{
  config: Extract<InteractiveActivityConfig, { kind: 'source-detective' }>;
  onSolved: (msg: string) => void;
  onAnnounce: (msg: string) => void;
}> = ({ config, onSolved, onAnnounce }) => {
  const [openedEvidenceIds, setOpenedEvidenceIds] = useState<string[]>([]);
  const [selectedReliableId, setSelectedReliableId] = useState<string>('');
  const [checkedChecklist, setCheckedChecklist] = useState<string[]>([]);
  const [conclusionIdx, setConclusionIdx] = useState<number | null>(null);
  const [reasonIdx, setReasonIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  const handleToggleCheck = (id: string) => {
    setCheckedChecklist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleVerify = () => {
    if (openedEvidenceIds.length < config.pages.length) {
      const msg = 'Abra as evidências de todas as páginas simuladas antes de concluir.';
      setFeedback(msg);
      onAnnounce(msg);
      return;
    }

    if (config.mode === 'compare-pages') {
      const reliablePage = config.pages.find((p) => p.reliable);
      if (selectedReliableId !== reliablePage?.id) {
        const msg = 'Compare autoria, data, origem e evidências e selecione a página mais confiável.';
        setFeedback(msg);
        onAnnounce(msg);
        return;
      }
      const requiredIds = config.checklistItems.filter((c) => c.required).map((c) => c.id);
      const forbiddenChecked = config.checklistItems
        .filter((c) => !c.required)
        .some((c) => checkedChecklist.includes(c.id));
      const allRequiredChecked = requiredIds.every((id) => checkedChecklist.includes(id));

      if (!allRequiredChecked || forbiddenChecked) {
        const msg =
          'Marque exatamente os 4 critérios essenciais: Autoria, Data, Origem e Evidências (exclamações coloridas não comprovam confiabilidade).';
        setFeedback(msg);
        onAnnounce(msg);
        return;
      }
      setFeedback('');
      onSolved(config.successMessage);
    } else {
      if (
        conclusionIdx !== config.correctConclusionIndex ||
        reasonIdx !== config.correctReasonIndex
      ) {
        const msg = 'Revise as evidências oficiais e selecione a conclusão sustentada e o motivo correto.';
        setFeedback(msg);
        onAnnounce(msg);
        return;
      }
      setFeedback('');
      onSolved(config.successMessage);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-950 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
        <span>Simulação educativa · Páginas e notícias fictícias para treino de verificação</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {config.pages.map((page) => {
          const evidenceOpen = openedEvidenceIds.includes(page.id);
          return (
            <div key={page.id} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5 text-xs">
                <p className="font-mono text-[11px] text-slate-500 break-all">{page.url}</p>
                <h4 className="font-display text-sm font-bold text-slate-900">{page.title}</h4>
                <p className="text-slate-700">{page.summary}</p>
                <dl className="pt-2 border-t border-slate-100 space-y-1">
                  <div><dt className="inline font-semibold text-slate-600">Autoria:</dt> <dd className="inline text-slate-800">{page.author}</dd></div>
                  <div><dt className="inline font-semibold text-slate-600">Data:</dt> <dd className="inline text-slate-800">{page.date}</dd></div>
                  <div><dt className="inline font-semibold text-slate-600">Origem:</dt> <dd className="inline text-slate-800">{page.origin}</dd></div>
                </dl>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenedEvidenceIds((prev) => (prev.includes(page.id) ? prev : [...prev, page.id]))
                  }
                  className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {evidenceOpen ? 'Evidências abertas' : 'Abrir evidências desta fonte'}
                </button>
                {evidenceOpen && (
                  <p className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-800">
                    <strong>Evidências:</strong> {page.evidence}
                  </p>
                )}

                {config.mode === 'compare-pages' && (
                  <button
                    type="button"
                    onClick={() => setSelectedReliableId(page.id)}
                    className={`w-full min-h-[38px] rounded-lg text-xs font-semibold border ${
                      selectedReliableId === page.id
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {selectedReliableId === page.id ? 'Selecionada como mais confiável' : 'Marcar como mais confiável'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {config.mode === 'compare-pages' ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <p className="text-xs font-bold text-slate-900">
            Selecione o que você precisa verificar antes de usar uma informação:
          </p>
          <div className="space-y-1.5">
            {config.checklistItems.map((item) => (
              <label key={item.id} className="flex items-center gap-2.5 text-xs text-slate-800 cursor-pointer min-h-[34px]">
                <input
                  type="checkbox"
                  checked={checkedChecklist.includes(item.id)}
                  onChange={() => handleToggleCheck(item.id)}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900">1. Qual conclusão é mais sustentada pelas evidências?</p>
            {config.conclusionOptions?.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => setConclusionIdx(idx)}
                className={`w-full min-h-[42px] text-left rounded-lg border px-3 py-2 text-xs ${
                  conclusionIdx === idx ? 'border-blue-700 bg-blue-50 font-semibold text-blue-950' : 'border-slate-200 bg-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900">2. Selecione o motivo:</p>
            {config.reasonOptions?.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => setReasonIdx(idx)}
                className={`w-full min-h-[42px] text-left rounded-lg border px-3 py-2 text-xs ${
                  reasonIdx === idx ? 'border-blue-700 bg-blue-50 font-semibold text-blue-950' : 'border-slate-200 bg-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {feedback && <p className="text-xs font-semibold text-rose-700">{feedback}</p>}

      <button
        type="button"
        onClick={handleVerify}
        className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
      >
        Conferir Investigação
      </button>
    </div>
  );
};

export const ComputingAdvancedActivity: React.FC<AdvancedActivityProps> = ({
  config,
  onSolved,
  onAnnounce,
}) => {
  switch (config.kind) {
    case 'browser-research-mission':
      return (
        <BrowserResearchActivity
          targetKeyword={config.targetKeyword}
          successMessage={config.successMessage}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    case 'digital-creator':
      return (
        <DigitalCreatorActivity
          mode={config.mode}
          theme={config.theme}
          successMessage={config.successMessage}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    case 'pixel-rgb':
      return (
        <PixelRgbActivity
          mode={config.mode}
          gridSize={config.gridSize}
          targetCode={config.targetCode}
          successMessage={config.successMessage}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    case 'graph-builder':
      return (
        <GraphBuilderActivity
          nodes={config.nodes}
          initialEdges={config.initialEdges}
          startNodeId={config.startNodeId}
          endNodeId={config.endNodeId}
          blockedEdgeFrom={config.blockedEdgeFrom}
          blockedEdgeTo={config.blockedEdgeTo}
          successMessage={config.successMessage}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    case 'os-storage-sim':
      return (
        <OsStorageSimActivity
          mode={config.mode}
          successMessage={config.successMessage}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    case 'source-detective':
      return (
        <SourceDetectiveActivity
          config={config}
          onSolved={onSolved}
          onAnnounce={onAnnounce}
        />
      );
    default:
      return null;
  }
};
