import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
  Volume2,
} from 'lucide-react';
import { InteractiveActivityConfig } from '../../types/browser';
import { speakPtBr } from '../../utils/speechPtBr';
import { ComputingAdvancedActivity } from './ComputingCreatorAndBrowser';

interface RemovedListEntry {
  item: string;
  index: number;
}

interface ComputingInteractiveActivityProps {
  missionId: string;
  isEarlyGrade: boolean;
  config: InteractiveActivityConfig;
  alreadyDone: boolean;
  initialDraftState?: Record<string, unknown>;
  onDraftStateChange?: (state: Record<string, unknown>) => void;
  onCompleteActivity: () => void;
}

function asStringRecord(val: unknown): Record<string, string> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === 'string') out[k] = v;
  }
  return out;
}

function asBooleanRecord(val: unknown): Record<string, boolean> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === 'boolean') out[k] = v;
  }
  return out;
}

function asStringArray(val: unknown): string[] | null {
  if (!Array.isArray(val)) return null;
  return val.filter((v): v is string => typeof v === 'string');
}

function asNumberArray(val: unknown): number[] {
  if (!Array.isArray(val)) return [];
  return val.filter((v): v is number => typeof v === 'number');
}

export const ComputingInteractiveActivity: React.FC<ComputingInteractiveActivityProps> = ({
  missionId,
  isEarlyGrade,
  config,
  alreadyDone,
  initialDraftState,
  onDraftStateChange,
  onCompleteActivity,
}) => {
  const draft = initialDraftState ?? {};
  const draftChangeRef = useRef(onDraftStateChange);
  draftChangeRef.current = onDraftStateChange;

  const [solvedMessage, setSolvedMessage] = useState<string | null>(
    alreadyDone ? config.successMessage : null
  );
  const [announcement, setAnnouncement] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // State: classify (one item at a time for 1st/2nd grade, or full list for 3rd-5th)
  const [assignments, setAssignments] = useState<Record<string, string>>(() =>
    asStringRecord(draft.assignments)
  );
  const [earlyItemIndex, setEarlyItemIndex] = useState<number>(() =>
    typeof draft.earlyItemIndex === 'number' ? draft.earlyItemIndex : 0
  );

  // State: order-steps
  const [orderedStepIds, setOrderedStepIds] = useState<string[]>(() => {
    if (config.kind !== 'order-steps') return [];
    const saved = asStringArray(draft.orderedStepIds);
    if (saved && saved.length === config.steps.length) return saved;
    return config.steps.map((s) => s.id);
  });

  // State: match-pairs
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(() =>
    typeof draft.selectedLeftId === 'string' ? draft.selectedLeftId : null
  );
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>(() =>
    asStringArray(draft.matchedPairIds) ?? []
  );
  const [pairFeedback, setPairFeedback] = useState<string>(() =>
    typeof draft.pairFeedback === 'string' ? draft.pairFeedback : ''
  );

  // State: info-formats (EF01CO04)
  const [savedNotice, setSavedNotice] = useState<boolean>(() => Boolean(draft.savedNotice));
  const [sentNotice, setSentNotice] = useState<boolean>(() => Boolean(draft.sentNotice));
  const [infoChoice, setInfoChoice] = useState<number | null>(() =>
    typeof draft.infoChoice === 'number' ? draft.infoChoice : null
  );

  // State: symbol-coder (EF01CO05)
  const [encodedSymbols, setEncodedSymbols] = useState<string[]>(() =>
    asStringArray(draft.encodedSymbols) ?? []
  );
  const [decodeChoice, setDecodeChoice] = useState<number | null>(() =>
    typeof draft.decodeChoice === 'number' ? draft.decodeChoice : null
  );

  // State: safety-scenario
  const [scenarioIdx, setScenarioIdx] = useState<number>(() =>
    typeof draft.scenarioIdx === 'number' ? draft.scenarioIdx : 0
  );
  const [scenarioAnswered, setScenarioAnswered] = useState<Record<string, boolean>>(() =>
    asBooleanRecord(draft.scenarioAnswered)
  );
  const [scenarioExplanation, setScenarioExplanation] = useState<string>(() =>
    typeof draft.scenarioExplanation === 'string' ? draft.scenarioExplanation : ''
  );

  // State: block-sequence
  const [selectedBlocks, setSelectedBlocks] = useState<string[]>(() =>
    asStringArray(draft.selectedBlocks) ?? []
  );
  const [activeMachineTab, setActiveMachineTab] = useState<number>(() =>
    typeof draft.activeMachineTab === 'number' ? draft.activeMachineTab : 0
  );
  const [executionLog, setExecutionLog] = useState<string[]>(() =>
    asStringArray(draft.executionLog) ?? []
  );
  const [testedConditionalInputs, setTestedConditionalInputs] = useState<number[]>(() =>
    asNumberArray(draft.testedConditionalInputs)
  );

  // State: logic-gate
  const [logicAnswers, setLogicAnswers] = useState<Record<string, boolean>>(() =>
    asBooleanRecord(draft.logicAnswers)
  );

  // State: data-tally
  const [talliedIds, setTalliedIds] = useState<string[]>(() =>
    asStringArray(draft.talliedIds) ?? []
  );
  const [winnerChoice, setWinnerChoice] = useState<string>(() =>
    typeof draft.winnerChoice === 'string' ? draft.winnerChoice : ''
  );

  // State: matrix-grid
  const [matrixGrid, setMatrixGrid] = useState<string[][]>(() => {
    if (config.kind !== 'matrix-grid') return [];
    if (Array.isArray(draft.matrixGrid) && draft.matrixGrid.length === config.initialGrid.length) {
      return (draft.matrixGrid as unknown[]).map((r, ri) =>
        Array.isArray(r) ? r.map(String) : [...config.initialGrid[ri]]
      );
    }
    return config.initialGrid.map((r) => [...r]);
  });
  const [selectedRow, setSelectedRow] = useState<number>(() =>
    typeof draft.selectedRow === 'number' ? draft.selectedRow : 0
  );
  const [selectedCol, setSelectedCol] = useState<number>(() =>
    typeof draft.selectedCol === 'number' ? draft.selectedCol : 0
  );

  // State: record-editor
  const [records, setRecords] = useState(() => {
    if (config.kind !== 'record-editor') return [];
    if (Array.isArray(draft.records) && draft.records.length === config.initialRecords.length) {
      return (draft.records as typeof config.initialRecords).map((r) => ({ ...r }));
    }
    return config.initialRecords.map((r) => ({ ...r }));
  });
  const [editingRecordId, setEditingRecordId] = useState(() => {
    if (config.kind !== 'record-editor') return '';
    if (typeof draft.editingRecordId === 'string' && draft.editingRecordId) {
      return draft.editingRecordId;
    }
    return config.initialRecords[0]?.id || '';
  });

  // State: list-editor
  const [listItems, setListItems] = useState<string[]>(() => {
    if (config.kind !== 'list-editor') return [];
    const saved = asStringArray(draft.listItems);
    return saved ?? [...config.initialItems];
  });
  const [removedListStack, setRemovedListStack] = useState<RemovedListEntry[]>(() => {
    if (config.kind !== 'list-editor' || !Array.isArray(draft.removedListStack)) return [];
    return (draft.removedListStack as unknown[]).filter(
      (entry): entry is RemovedListEntry =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof (entry as RemovedListEntry).item === 'string' &&
        typeof (entry as RemovedListEntry).index === 'number'
    );
  });

  const isAdvancedKind =
    config.kind === 'browser-research-mission' ||
    config.kind === 'digital-creator' ||
    config.kind === 'pixel-rgb' ||
    config.kind === 'graph-builder' ||
    config.kind === 'os-storage-sim' ||
    config.kind === 'source-detective';

  const isFirstEmitRef = useRef(true);
  useEffect(() => {
    if (isAdvancedKind) return;
    if (isFirstEmitRef.current) {
      isFirstEmitRef.current = false;
      return;
    }
    const cb = draftChangeRef.current;
    if (!cb) return;

    switch (config.kind) {
      case 'classify':
        cb({ assignments, earlyItemIndex });
        break;
      case 'order-steps':
        cb({ orderedStepIds });
        break;
      case 'match-pairs':
        cb({ selectedLeftId, matchedPairIds, pairFeedback });
        break;
      case 'info-formats':
        cb({ savedNotice, sentNotice, infoChoice });
        break;
      case 'symbol-coder':
        cb({ encodedSymbols, decodeChoice });
        break;
      case 'safety-scenario':
        cb({ scenarioIdx, scenarioAnswered, scenarioExplanation });
        break;
      case 'block-sequence':
        cb({ selectedBlocks, activeMachineTab, executionLog, testedConditionalInputs });
        break;
      case 'logic-gate':
        cb({ logicAnswers });
        break;
      case 'data-tally':
        cb({ talliedIds, winnerChoice });
        break;
      case 'matrix-grid':
        cb({ matrixGrid, selectedRow, selectedCol });
        break;
      case 'record-editor':
        cb({ records, editingRecordId });
        break;
      case 'list-editor':
        cb({ listItems, removedListStack });
        break;
      default:
        break;
    }
  }, [
    isAdvancedKind,
    config.kind,
    assignments,
    earlyItemIndex,
    orderedStepIds,
    selectedLeftId,
    matchedPairIds,
    pairFeedback,
    savedNotice,
    sentNotice,
    infoChoice,
    encodedSymbols,
    decodeChoice,
    scenarioIdx,
    scenarioAnswered,
    scenarioExplanation,
    selectedBlocks,
    activeMachineTab,
    executionLog,
    testedConditionalInputs,
    logicAnswers,
    talliedIds,
    winnerChoice,
    matrixGrid,
    selectedRow,
    selectedCol,
    records,
    editingRecordId,
    listItems,
    removedListStack,
  ]);

  const announce = (msg: string) => {
    setAnnouncement(msg);
  };

  const markSolved = (msg: string) => {
    setErrorMessage('');
    setSolvedMessage(msg);
    setAnnouncement(msg);
    onCompleteActivity();
  };

  // ============================================================================
  // RENDERERS BY KIND
  // ============================================================================
  const renderBody = () => {
    // Delegate advanced mini-apps
    if (isAdvancedKind) {
      return (
        <ComputingAdvancedActivity
          config={config}
          initialDraftState={initialDraftState}
          onDraftStateChange={onDraftStateChange}
          onSolved={markSolved}
          onAnnounce={announce}
        />
      );
    }

    // 1. CLASSIFY
    if (config.kind === 'classify') {
      if (isEarlyGrade) {
        const currentItem = config.items[earlyItemIndex];
        const allDone = Object.keys(assignments).length >= config.items.length;

        const handlePickCategory = (catId: string) => {
          if (!currentItem) return;
          if (catId !== currentItem.correctCategoryId) {
            const msg = 'QUASE! OLHE BEM PARA A FUNÇÃO DESSE ITEM E TENTE O OUTRO GRUPO.';
            setErrorMessage(msg);
            announce(msg);
            return;
          }
          setErrorMessage('');
          const next = { ...assignments, [currentItem.id]: catId };
          setAssignments(next);
          announce(`ACERTOU! ${currentItem.label} FOI CLASSIFICADO.`);
          if (earlyItemIndex + 1 < config.items.length) {
            setEarlyItemIndex(earlyItemIndex + 1);
          } else {
            markSolved(config.successMessage);
          }
        };

        return (
          <div className="space-y-4">
            {!allDone && currentItem ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                <p className="text-xs font-mono text-blue-800">
                  ITEM {earlyItemIndex + 1} DE {config.items.length}
                </p>
                <p className="font-display text-lg font-bold text-slate-900">{currentItem.label}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {config.categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handlePickCategory(cat.id)}
                      className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-900 hover:border-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.categories.map((cat) => (
                <div key={cat.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-bold text-slate-800">{cat.label}</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {config.items
                      .filter((it) => assignments[it.id] === cat.id)
                      .map((it) => (
                        <li key={it.id} className="flex items-center gap-1.5 font-semibold text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          {it.label}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );
      }

      // 3º ao 5º ano: todos os itens visíveis com seleção por botão acessível
      const handleVerifyClassify = () => {
        const allPicked = config.items.every((it) => assignments[it.id]);
        if (!allPicked) {
          setErrorMessage('Classifique todos os itens antes de conferir.');
          announce('Classifique todos os itens antes de conferir.');
          return;
        }
        const wrong = config.items.filter((it) => assignments[it.id] !== it.correctCategoryId);
        if (wrong.length > 0) {
          const msg = `Revise ${wrong.length} ${wrong.length === 1 ? 'item' : 'itens'} (${wrong.map((w) => w.label).join(', ')}).`;
          setErrorMessage(msg);
          announce(msg);
          return;
        }
        markSolved(config.successMessage);
      };

      return (
        <div className="space-y-4">
          {config.extraNote && (
            <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-950 font-medium">
              {config.extraNote}
            </p>
          )}
          <div className="space-y-2.5">
            {config.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <span className="text-xs sm:text-sm font-semibold text-slate-900">{item.label}</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Classificar ${item.label}`}>
                  {config.categories.map((cat) => {
                    const active = assignments[item.id] === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setAssignments((prev) => ({ ...prev, [item.id]: cat.id }));
                          setErrorMessage('');
                        }}
                        className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleVerifyClassify}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
          >
            Conferir Classificação
          </button>
        </div>
      );
    }

    // 2. ORDER-STEPS (totalmente por teclado: Subir / Descer)
    if (config.kind === 'order-steps') {
      const move = (idx: number, delta: number) => {
        const target = idx + delta;
        if (target < 0 || target >= orderedStepIds.length) return;
        const copy = [...orderedStepIds];
        [copy[idx], copy[target]] = [copy[target], copy[idx]];
        setOrderedStepIds(copy);
        setErrorMessage('');
      };

      const checkOrder = () => {
        const validOrders =
          config.acceptedOrderIds && config.acceptedOrderIds.length > 0
            ? config.acceptedOrderIds
            : [config.correctOrderIds];
        const isValid = validOrders.some(
          (valid) =>
            valid.length === orderedStepIds.length &&
            orderedStepIds.every((id, i) => id === valid[i])
        );
        if (isValid) {
          markSolved(config.successMessage);
        } else {
          const msg = isEarlyGrade
            ? 'AINDA NÃO ESTÁ NA ORDEM CERTA. PENSE NO QUE FAZEMOS PRIMEIRO E POR ÚLTIMO!'
            : 'A ordem ainda precisa de ajuste. Confira o primeiro e o último passo.';
          setErrorMessage(msg);
          announce(msg);
        }
      };

      return (
        <div className="space-y-3">
          <ol className="space-y-2">
            {orderedStepIds.map((id, idx) => {
              const step = config.steps.find((s) => s.id === id)!;
              return (
                <li
                  key={id}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="text-xs sm:text-sm font-semibold text-slate-900">
                    <span className="font-mono text-blue-700 mr-2">{idx + 1}.</span>
                    {step.text}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                      aria-label={`Mover passo ${step.text} para cima`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-35"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedStepIds.length - 1}
                      onClick={() => move(idx, 1)}
                      aria-label={`Mover passo ${step.text} para baixo`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-35"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={checkOrder}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
          >
            {isEarlyGrade ? 'CONFERIR ORDEM' : 'Conferir ordem'}
          </button>
        </div>
      );
    }

    // 3. MATCH-PAIRS (acessível por teclado: selecione esquerda -> selecione direita)
    if (config.kind === 'match-pairs') {
      // Ordem determinística variada na coluna da direita
      const rightItems = [...config.pairs].reverse();

      const handlePickRight = (pairId: string) => {
        if (!selectedLeftId) {
          setErrorMessage(
            isEarlyGrade
              ? 'PRIMEIRO TOQUE EM UM ITEM DA ESQUERDA.'
              : 'Selecione primeiro um item na coluna da esquerda.'
          );
          return;
        }
        if (selectedLeftId === pairId) {
          const found = config.pairs.find((p) => p.id === pairId)!;
          const next = matchedPairIds.includes(pairId)
            ? matchedPairIds
            : [...matchedPairIds, pairId];
          setMatchedPairIds(next);
          setSelectedLeftId(null);
          setErrorMessage('');
          setPairFeedback(found.feedback);
          announce(found.feedback);
          if (next.length === config.pairs.length) {
            markSolved(config.successMessage);
          }
        } else {
          const msg = isEarlyGrade
            ? 'ESSE PAR NÃO COMBINA. TENTE OUTRA OPÇÃO!'
            : 'Essa associação não combina. Tente outra opção na coluna da direita.';
          setErrorMessage(msg);
          announce(msg);
        }
      };

      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">{config.leftLabel}</p>
              {config.pairs.map((p) => {
                const done = matchedPairIds.includes(p.id);
                const selected = selectedLeftId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={done}
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedLeftId(p.id);
                      setErrorMessage('');
                      announce(`Selecionado: ${p.left}. Agora escolha o par correspondente na coluna da direita.`);
                    }}
                    className={`w-full min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                      done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : selected
                          ? 'border-blue-700 bg-blue-50 text-blue-950 ring-2 ring-blue-200'
                          : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {done && '✓ '}
                    {p.left}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">{config.rightLabel}</p>
              {rightItems.map((p) => {
                const done = matchedPairIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={done}
                    onClick={() => handlePickRight(p.id)}
                    className={`w-full min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                      done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-blue-500 hover:bg-blue-50/40'
                    }`}
                  >
                    {done && '✓ '}
                    {p.right}
                  </button>
                );
              })}
            </div>
          </div>

          {pairFeedback && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {pairFeedback}
            </p>
          )}
        </div>
      );
    }

    // 4. INFO-FORMATS (EF01CO04)
    if (config.kind === 'info-formats') {
      const checkInfo = (idx: number) => {
        setInfoChoice(idx);
        if (idx !== config.correctIndex) {
          setErrorMessage('OBSERVE DE NOVO: TEXTO, DESENHO E ÁUDIO FALAM DA MESMA AULA NO JARDIM.');
          return;
        }
        if (!savedNotice || !sentNotice) {
          setErrorMessage('TOQUE TAMBÉM NOS BOTÕES "GUARDAR AVISO" E "ENVIAR AVISO"!');
          return;
        }
        markSolved(config.successMessage);
      };

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="font-bold text-blue-800">1. EM TEXTO</p>
              <p className="mt-1.5 font-semibold text-slate-900">{config.messageText}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <p className="font-bold text-amber-900">2. EM PICTOGRAMA</p>
              <p className="mt-1.5 font-semibold text-slate-900">{config.pictogramLabel}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-2">
              <p className="font-bold text-emerald-900">3. EM ÁUDIO</p>
              <button
                type="button"
                onClick={() => speakPtBr(config.audioScript)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
              >
                <Volume2 className="w-4 h-4" />
                OUVIR AVISO
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSavedNotice(true);
                announce('Aviso guardado na pasta simulada da turma.');
                if (sentNotice && infoChoice === config.correctIndex) {
                  markSolved(config.successMessage);
                }
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold border ${
                savedNotice ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-900 border-slate-300'
              }`}
            >
              {savedNotice ? '✓ AVISO GUARDADO' : 'GUARDAR AVISO'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSentNotice(true);
                announce('Aviso enviado no mural simulado da turma.');
                if (savedNotice && infoChoice === config.correctIndex) {
                  markSolved(config.successMessage);
                }
              }}
              className={`min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${
                sentNotice ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-blue-700 text-white border-blue-700'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {sentNotice ? '✓ AVISO ENVIADO' : 'ENVIAR AVISO NA SIMULAÇÃO'}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900">{config.question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {config.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => checkInfo(idx)}
                  className={`min-h-[44px] text-left rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                    infoChoice === idx ? 'border-blue-700 bg-blue-50 text-blue-950' : 'border-slate-300 bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 5. SYMBOL-CODER (EF01CO05)
    if (config.kind === 'symbol-coder') {
      const encodedOk =
        encodedSymbols.length === config.expectedSymbols.length &&
        encodedSymbols.every((s, i) => s === config.expectedSymbols[i]);

      const verifyCoder = (chosenDecodeIdx: number) => {
        setDecodeChoice(chosenDecodeIdx);
        if (!encodedOk) {
          setErrorMessage('PRIMEIRO MONTE OS 3 SÍMBOLOS NA ORDEM: SOL + ÁGUA + PLANTA.');
          return;
        }
        if (chosenDecodeIdx !== config.correctDecodeIndex) {
          setErrorMessage('OLHE A LEGENDA NUMÉRICA (1=SOL, 2=ÁGUA, 3=PLANTA) E TENTE DE NOVO.');
          return;
        }
        markSolved(config.successMessage);
      };

      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <p className="text-xs font-bold text-slate-800">LEGENDA DE SÍMBOLOS:</p>
            <div className="flex flex-wrap gap-2">
              {config.legend.map((item) => (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => {
                    if (encodedSymbols.length < 3) {
                      setEncodedSymbols((prev) => [...prev, item.symbol]);
                      setErrorMessage('');
                    }
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-blue-50 text-xs font-bold text-slate-900"
                >
                  {item.symbol} = {item.meaning}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setEncodedSymbols([])}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-200 text-xs font-bold text-slate-800"
              >
                LIMPAR
              </button>
            </div>
            <p className="text-xs font-mono text-blue-900">
              SUA MENSAGEM PARA “{config.encodeTarget}”:{' '}
              <strong>{encodedSymbols.length ? encodedSymbols.join('  ') : '(TOQUE NOS SÍMBOLOS ACIMA)'}</strong>
              {encodedOk && ' ✓'}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900">
              AGORA DECIFRE O OUTRO CÓDIGO: <span className="font-mono text-blue-800">{config.decodeCode}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {config.decodeOptions.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => verifyCoder(idx)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold ${
                    decodeChoice === idx ? 'border-blue-700 bg-blue-50 text-blue-950' : 'border-slate-300 bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 6. SAFETY-SCENARIO
    if (config.kind === 'safety-scenario') {
      const current = config.scenarios[scenarioIdx];
      const handleOption = (idx: number) => {
        if (idx === current.correctIndex) {
          setErrorMessage('');
          setScenarioExplanation(current.explanation);
          const next = { ...scenarioAnswered, [current.id]: true };
          setScenarioAnswered(next);
          announce(current.explanation);
          if (Object.keys(next).length === config.scenarios.length) {
            markSolved(config.successMessage);
          }
        } else {
          const msg = isEarlyGrade
            ? 'ATENÇÃO! ESSA AÇÃO PODE COLOCAR SEUS DADOS EM RISCO. ESCOLHA A OPÇÃO SEGURA.'
            : 'Atenção: essa opção expõe dados ou cria risco. Escolha a decisão segura.';
          setErrorMessage(msg);
          announce(msg);
        }
      };

      return (
        <div className="space-y-4">
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-950 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{config.simulationBanner}</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono break-all">{current.fakeUrl}</span>
              <span className="font-mono shrink-0">
                Cenário {scenarioIdx + 1}/{config.scenarios.length}
              </span>
            </div>

            <p className="font-display text-sm sm:text-base font-bold text-slate-900">
              {current.message}
            </p>

            <div className="space-y-2">
              {current.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleOption(idx)}
                  className="w-full min-h-[46px] text-left rounded-xl border border-slate-300 bg-slate-50 hover:border-blue-600 hover:bg-blue-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900"
                >
                  {opt}
                </button>
              ))}
            </div>

            {scenarioExplanation && scenarioAnswered[current.id] && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                <span className="font-semibold">{scenarioExplanation}</span>
                {scenarioIdx + 1 < config.scenarios.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setScenarioIdx(scenarioIdx + 1);
                      setScenarioExplanation('');
                      setErrorMessage('');
                      announce(`Avançou para o cenário ${scenarioIdx + 2} de ${config.scenarios.length}.`);
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-700 text-white font-semibold"
                  >
                    {isEarlyGrade ? 'PRÓXIMO CENÁRIO' : 'Próximo cenário'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    // 7. BLOCK-SEQUENCE (EF01CO03, EF02CO02, EF02CO03, EF03CO02, EF04CO03, EF05CO04)
    if (config.kind === 'block-sequence') {
      const addBlock = (id: string) => {
        if (selectedBlocks.includes(id)) return;
        setSelectedBlocks((prev) => [...prev, id]);
        setErrorMessage('');
        setExecutionLog([]);
      };

      const executeSequence = () => {
        const matches =
          selectedBlocks.length === config.targetSequenceIds.length &&
          selectedBlocks.every((id, i) => id === config.targetSequenceIds[i]);

        if (!matches) {
          const msg = isEarlyGrade
            ? 'CONFIRA OS BLOCOS E A ORDEM! TOQUE EM LIMPAR E MONTE NOVAMENTE.'
            : 'A sequência ainda não corresponde ao objetivo. Limpe e monte os blocos na ordem correta.';
          setErrorMessage(msg);
          announce(msg);
          return;
        }

        const logs = selectedBlocks.map((id, i) => {
          const block = config.availableBlocks.find((b) => b.id === id)!;
          return `Passo ${i + 1}: ${block.label}`;
        });
        if (config.variant === 'repeat-3') {
          logs.push('Execução: Vaso 1 regado → Vaso 2 regado → Vaso 3 regado (3/3).');
        } else if (config.variant === 'while-books') {
          logs.push('Execução: Livro 1 guardado → Livro 2 guardado → Livro 3 guardado → Mesa vazia (parou!).');
        } else if (config.variant === 'nested-loop') {
          logs.push('Execução: Fileira 1 (3 mudas) + Fileira 2 (3 mudas) = 6 mudas → Parada ativada!');
        }
        setExecutionLog(logs);
        setErrorMessage('');

        if (config.conditionalTests && config.conditionalTests.length > 0) {
          announce('Algoritmo montado! Agora teste as duas entradas abaixo para acionar SE e SENÃO.');
        } else {
          markSolved(config.successMessage);
        }
      };

      return (
        <div className="space-y-4">
          {config.machineTabs && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex flex-wrap gap-2">
                {config.machineTabs.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveMachineTab(idx)}
                    className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border ${
                      activeMachineTab === idx
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-700">
                COMANDOS DISPONÍVEIS:{' '}
                <strong className="font-mono">{config.machineTabs[activeMachineTab].commands.join(' · ')}</strong>
              </p>
            </div>
          )}

          {config.comparisonNote && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-rose-950">
                {config.comparisonNote.vague}
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-emerald-950 font-semibold">
                {config.comparisonNote.precise}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">
                {isEarlyGrade ? 'BLOCOS DISPONÍVEIS (TOQUE PARA ADICIONAR):' : 'Blocos disponíveis (clique para montar):'}
              </p>
              {config.availableBlocks.map((b) => {
                const used = selectedBlocks.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={used}
                    onClick={() => addBlock(b.id)}
                    className="w-full min-h-[42px] text-left rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-900 hover:border-blue-600 disabled:opacity-40"
                  >
                    + {b.label}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">
                  {isEarlyGrade ? 'SUA SEQUÊNCIA:' : 'Sua sequência de comandos:'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBlocks([]);
                    setExecutionLog([]);
                    setErrorMessage('');
                  }}
                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isEarlyGrade ? 'LIMPAR' : 'Limpar'}
                </button>
              </div>
              {selectedBlocks.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">Nenhum bloco adicionado ainda.</p>
              ) : (
                <ol className="space-y-1.5">
                  {selectedBlocks.map((id, i) => {
                    const block = config.availableBlocks.find((b) => b.id === id)!;
                    return (
                      <li
                        key={id}
                        className="rounded-lg bg-blue-700 text-white px-3 py-2 text-xs font-mono"
                      >
                        {i + 1}. {block.label}
                      </li>
                    );
                  })}
                </ol>
              )}

              <button
                type="button"
                onClick={executeSequence}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <Play className="w-4 h-4" />
                {isEarlyGrade ? 'EXECUTAR PASSOS' : 'Executar algoritmo'}
              </button>
            </div>
          </div>

          {executionLog.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-1.5 text-xs text-emerald-950">
              {config.revealKeyword && (
                <p className="font-display text-sm font-bold text-blue-900">
                  PALAVRA NOVA: {config.revealKeyword}
                </p>
              )}
              {executionLog.map((line) => (
                <p key={line} className="font-mono">{line}</p>
              ))}
            </div>
          )}

          {config.conditionalTests && executionLog.length > 0 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-blue-950">
                Teste agora as duas entradas diferentes para verificar o caminho SE e o caminho SENÃO:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {config.conditionalTests.map((t, idx) => {
                  const tested = testedConditionalInputs.includes(idx);
                  return (
                    <button
                      key={t.inputLabel}
                      type="button"
                      onClick={() => {
                        const next = tested ? testedConditionalInputs : [...testedConditionalInputs, idx];
                        setTestedConditionalInputs(next);
                        announce(`${t.inputLabel}: ${t.expectedBranch}`);
                        if (next.length === config.conditionalTests!.length) {
                          markSolved(config.successMessage);
                        }
                      }}
                      className={`min-h-[48px] text-left rounded-xl border p-3 text-xs ${
                        tested ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-slate-300 bg-white'
                      }`}
                    >
                      <p className="font-bold">Entrada: {t.inputLabel}</p>
                      {tested && <p className="mt-1 font-mono text-emerald-800">{t.expectedBranch}</p>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    // 8. LOGIC-GATE (EF03CO01 e EF05CO03)
    if (config.kind === 'logic-gate') {
      const verifyLogic = () => {
        const allAnswered = config.statements.every((s) => logicAnswers[s.id] !== undefined);
        if (!allAnswered) {
          setErrorMessage('Julgue todas as afirmações como Verdadeiro ou Falso.');
          return;
        }
        const allCorrect = config.statements.every((s) => logicAnswers[s.id] === s.expectedResult);
        if (!allCorrect) {
          setErrorMessage('Alguma afirmação precisa de revisão. Releia os fatos da cena e a regra lógica.');
          return;
        }
        markSolved(config.successMessage);
      };

      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs sm:text-sm font-semibold text-blue-950">
            {config.sceneDescription}
          </div>

          <div className="space-y-2.5">
            {config.statements.map((st) => {
              const ans = logicAnswers[st.id];
              return (
                <div key={st.id} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">
                      {st.secondText ? (
                        <>
                          {st.text}{' '}
                          <span className="font-mono font-bold text-blue-800">{st.operator}</span>{' '}
                          {st.secondText}
                        </>
                      ) : (
                        st.text
                      )}
                    </p>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        aria-pressed={ans === true}
                        onClick={() => {
                          setLogicAnswers((prev) => ({ ...prev, [st.id]: true }));
                          setErrorMessage('');
                        }}
                        className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold border ${
                          ans === true ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 border-slate-300'
                        }`}
                      >
                        Verdadeiro
                      </button>
                      <button
                        type="button"
                        aria-pressed={ans === false}
                        onClick={() => {
                          setLogicAnswers((prev) => ({ ...prev, [st.id]: false }));
                          setErrorMessage('');
                        }}
                        className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold border ${
                          ans === false ? 'bg-rose-700 text-white border-rose-700' : 'bg-slate-50 border-slate-300'
                        }`}
                      >
                        Falso
                      </button>
                    </div>
                  </div>
                  {ans !== undefined && (
                    <p className={`text-xs ${ans === st.expectedResult ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {ans === st.expectedResult ? `Correto: ${st.explanation}` : 'Reavalie observando os fatos acima.'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={verifyLogic}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800"
          >
            Conferir Raciocínio Lógico
          </button>
        </div>
      );
    }

    // 9. DATA-TALLY (EF03CO04)
    if (config.kind === 'data-tally') {
      const counts: Record<string, number> = {};
      config.choices.forEach((c) => {
        counts[c] = config.rawRecords.filter((r) => talliedIds.includes(r.id) && r.choice === c).length;
      });
      const allTallied = talliedIds.length === config.rawRecords.length;

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {config.rawRecords.map((rec) => {
              const counted = talliedIds.includes(rec.id);
              return (
                <button
                  key={rec.id}
                  type="button"
                  disabled={counted}
                  onClick={() => {
                    setTalliedIds((prev) => [...prev, rec.id]);
                    announce(`${rec.voter} contabilizada para ${rec.choice}.`);
                  }}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold text-left ${
                    counted ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white hover:bg-blue-50'
                  }`}
                >
                  {counted ? '✓ ' : '+ '}
                  {rec.voter}: <strong>{rec.choice}</strong>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <p className="text-xs font-bold text-slate-800">Tabela de Contagem ({talliedIds.length}/{config.rawRecords.length} fichas):</p>
            <div className="space-y-1.5">
              {config.choices.map((c) => (
                <div key={c} className="flex items-center gap-3 text-xs">
                  <span className="w-24 font-semibold text-slate-800">{c}</span>
                  <div className="flex-1 h-4 bg-slate-200 rounded-md overflow-hidden">
                    <div
                      className="h-full bg-blue-700 transition-all"
                      style={{ width: `${(counts[c] / Math.max(1, config.rawRecords.length)) * 100}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums font-bold w-8 text-right">{counts[c]}</span>
                </div>
              ))}
            </div>
          </div>

          {!allTallied ? (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
            >
              Conte todas as {config.rawRecords.length} fichas antes de escolher o tema vencedor (faltam{' '}
              {config.rawRecords.length - talliedIds.length}{' '}
              {config.rawRecords.length - talliedIds.length === 1 ? 'ficha' : 'fichas'}).
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900">{config.winnerQuestion}</p>
              <div className="flex flex-wrap gap-2">
                {config.choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setWinnerChoice(c);
                      const maxVal = Math.max(...Object.values(counts));
                      if (counts[c] === maxVal) {
                        markSolved(config.successMessage);
                      } else {
                        setErrorMessage('Olhe na tabela qual tema recebeu o maior número de votos.');
                      }
                    }}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold ${
                      winnerChoice === c ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // 10. MATRIX-GRID (EF04CO01)
    if (config.kind === 'matrix-grid') {
      const colLetters = ['A', 'B', 'C', 'D'];
      const applyValue = (val: string) => {
        const next = matrixGrid.map((row, ri) =>
          row.map((cell, ci) => (ri === selectedRow && ci === selectedCol ? val : cell))
        );
        setMatrixGrid(next);
        announce(`Célula Linha ${selectedRow + 1}, Coluna ${colLetters[selectedCol]} atualizada para ${val}.`);

        const allTasksDone = config.tasks.every(
          (t) => next[t.targetRow]?.[t.targetCol] === t.expectedValue
        );
        if (allTasksDone) {
          markSolved(config.successMessage);
        }
      };

      return (
        <div className="space-y-4">
          <ul className="space-y-1 text-xs">
            {config.tasks.map((t) => {
              const ok = matrixGrid[t.targetRow]?.[t.targetCol] === t.expectedValue;
              return (
                <li key={t.id} className="flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${ok ? 'text-emerald-600' : 'text-slate-300'}`} />
                  <span className={ok ? 'font-semibold text-emerald-900' : 'text-slate-800'}>{t.instruction}</span>
                </li>
              );
            })}
          </ul>

          {/* Seletor de Coordenadas acessível */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
            <label className="flex items-center gap-1.5 font-semibold">
              Linha:
              <select
                value={selectedRow}
                onChange={(e) => setSelectedRow(Number(e.target.value))}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 font-mono"
              >
                {[0, 1, 2, 3].map((r) => (
                  <option key={r} value={r}>Linha {r + 1}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 font-semibold">
              Coluna:
              <select
                value={selectedCol}
                onChange={(e) => setSelectedCol(Number(e.target.value))}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 font-mono"
              >
                {colLetters.map((l, ci) => (
                  <option key={l} value={ci}>Coluna {l}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {config.palette.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => applyValue(p.value)}
                  className="min-h-[38px] px-3 py-1 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-800"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tabela Matriz */}
          <div className="overflow-x-auto">
            <table className="w-full max-w-md border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-slate-500 font-mono">L / C</th>
                  {colLetters.map((l) => (
                    <th key={l} className="p-2 text-slate-700 font-mono font-bold">Col {l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixGrid.map((row, ri) => (
                  <tr key={ri}>
                    <th className="p-2 text-slate-700 font-mono font-bold">L{ri + 1}</th>
                    {row.map((val, ci) => {
                      const active = ri === selectedRow && ci === selectedCol;
                      return (
                        <td key={ci} className="p-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRow(ri);
                              setSelectedCol(ci);
                            }}
                            aria-label={`Linha ${ri + 1} Coluna ${colLetters[ci]}: ${val}`}
                            className={`w-full min-h-[44px] rounded-lg border px-2 py-1 text-xs font-semibold ${
                              active
                                ? 'border-blue-700 bg-blue-50 text-blue-950 ring-2 ring-blue-200'
                                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            {val}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // 11. RECORD-EDITOR (EF04CO02)
    if (config.kind === 'record-editor') {
      const activeRecord = records.find((r) => r.id === editingRecordId) || records[0];

      const updateField = (field: 'titulo' | 'autor' | 'categoria', value: string) => {
        const next = records.map((r) => (r.id === activeRecord.id ? { ...r, [field]: value } : r));
        setRecords(next);
        const target = next.find((r) => r.id === config.targetRecordId);
        if (target && target.categoria === config.expectedCategory) {
          markSolved(config.successMessage);
        }
      };

      return (
        <div className="space-y-4">
          <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-950">
            Objetivo: {config.goalInstruction}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Registros do catálogo:</p>
              {records.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setEditingRecordId(rec.id)}
                  className={`w-full text-left rounded-xl border p-3 text-xs ${
                    editingRecordId === rec.id ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <p className="font-bold text-slate-900">{rec.titulo}</p>
                  <p className="text-slate-600">Autor: {rec.autor} · Categoria: <strong>{rec.categoria}</strong></p>
                </button>
              ))}
            </div>

            {activeRecord && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
                <p className="font-bold text-slate-900">Editar campos nomeados do registro selecionado:</p>
                <label className="block font-semibold text-slate-700">
                  Título:
                  <input
                    type="text"
                    value={activeRecord.titulo}
                    onChange={(e) => updateField('titulo', e.target.value)}
                    className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5"
                  />
                </label>
                <label className="block font-semibold text-slate-700">
                  Autor:
                  <input
                    type="text"
                    value={activeRecord.autor}
                    onChange={(e) => updateField('autor', e.target.value)}
                    className="mt-1 w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5"
                  />
                </label>
                <label className="block font-semibold text-slate-700">
                  Categoria:
                  <select
                    value={activeRecord.categoria}
                    onChange={(e) => updateField('categoria', e.target.value)}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5"
                  >
                    {['Ciências', 'Geografia', 'Literatura', 'Receitas', 'Matemática'].map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
        </div>
      );
    }

    // 12. LIST-EDITOR (EF05CO01)
    if (config.kind === 'list-editor') {
      const preservedItems = config.initialItems.filter((item) => item !== config.itemToRemove);
      const hasAdded = listItems.includes(config.itemToAdd);
      const hasRemoved = !listItems.includes(config.itemToRemove);
      const isFirstOk = listItems[0] === config.expectedFirstItem;
      const missingPreserved = preservedItems.filter((item) => !listItems.includes(item));
      const allPreserved = missingPreserved.length === 0;
      const exactExpectedLength = listItems.length === preservedItems.length + 1;

      const checkList = (next: string[]) => {
        const missing = preservedItems.filter((item) => !next.includes(item));
        if (missing.length > 0) {
          const msg = `Atenção: preserve ${missing.join(' e ')} na lista. Clique em “Desfazer remoção” para recuperar.`;
          setErrorMessage(msg);
          announce(msg);
          return;
        }
        setErrorMessage('');
        if (
          next.includes(config.itemToAdd) &&
          !next.includes(config.itemToRemove) &&
          next[0] === config.expectedFirstItem &&
          next.length === preservedItems.length + 1
        ) {
          markSolved(config.successMessage);
        }
      };

      const addTarget = () => {
        if (listItems.includes(config.itemToAdd)) return;
        const next = [...listItems, config.itemToAdd];
        setListItems(next);
        announce(`${config.itemToAdd} inserido na lista.`);
        checkList(next);
      };

      const removeAt = (idx: number) => {
        const removed = listItems[idx];
        const next = listItems.filter((_, i) => i !== idx);
        setListItems(next);
        setRemovedListStack((prev) => [...prev, { item: removed, index: idx }]);
        announce(`${removed} retirado da lista.`);
        checkList(next);
      };

      const handleUndoRemoval = () => {
        if (removedListStack.length === 0) return;
        const last = removedListStack[removedListStack.length - 1];
        setRemovedListStack((prev) => prev.slice(0, -1));
        if (listItems.includes(last.item)) return;
        const insertAt = Math.min(Math.max(0, last.index), listItems.length);
        const next = [
          ...listItems.slice(0, insertAt),
          last.item,
          ...listItems.slice(insertAt),
        ];
        setListItems(next);
        announce(`${last.item} devolvido para a lista.`);
        checkList(next);
      };

      const moveItem = (idx: number, delta: number) => {
        const target = idx + delta;
        if (target < 0 || target >= listItems.length) return;
        const next = [...listItems];
        [next[idx], next[target]] = [next[target], next[idx]];
        setListItems(next);
        checkList(next);
      };

      return (
        <div className="space-y-4">
          <ul className="space-y-1 text-xs">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 ${hasAdded ? 'text-emerald-600' : 'text-slate-300'}`} />
              <span>1. Inserir “{config.itemToAdd}” na lista</span>
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 ${hasRemoved ? 'text-emerald-600' : 'text-slate-300'}`} />
              <span>2. Retirar “{config.itemToRemove}” da lista</span>
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 ${isFirstOk ? 'text-emerald-600' : 'text-slate-300'}`} />
              <span>3. Reorganizar para que “{config.expectedFirstItem}” fique em 1º lugar</span>
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 ${allPreserved && exactExpectedLength ? 'text-emerald-600' : allPreserved ? 'text-sky-600' : 'text-rose-500'}`} />
              <span>
                4. Preservar na lista: <strong>{preservedItems.join(' e ')}</strong>
              </span>
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={hasAdded}
              onClick={addTarget}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-45"
            >
              <Plus className="w-4 h-4" />
              Inserir “{config.itemToAdd}”
            </button>

            <button
              type="button"
              disabled={removedListStack.length === 0}
              onClick={handleUndoRemoval}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-bold hover:bg-amber-100 disabled:opacity-45"
            >
              <Undo2 className="w-4 h-4" />
              Desfazer remoção
            </button>
          </div>

          <ol className="space-y-2">
            {listItems.map((item, idx) => (
              <li
                key={item}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <span className="font-semibold text-slate-900">
                  <span className="font-mono text-blue-700 mr-2">{idx + 1}.</span>
                  {item}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={`Mover ${item} para cima`}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === listItems.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={`Mover ${item} para baixo`}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 disabled:opacity-35"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    aria-label={`Retirar ${item}`}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );
    }

    return null;
  };

  return (
    <div key={missionId} className="space-y-4">
      <p className="text-sm font-semibold text-slate-900 leading-relaxed">{config.prompt}</p>

      {renderBody()}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
        >
          {errorMessage}
        </div>
      )}

      {solvedMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-start gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{solvedMessage}</span>
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
};
